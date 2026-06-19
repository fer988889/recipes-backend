import {
  BadGatewayException,
  BadRequestException,
  ConflictException,
  GoneException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { plainToInstance } from 'class-transformer';
import { DataSource } from 'typeorm';
import { GeminiService } from 'src/shared/services/gemini.service';
import { SerperImageService } from 'src/shared/services/serper-image.service';
import {
  CreateGameDto,
  CreateGameResponseDto,
  SaveGameDto,
  SavedGameResponseDto,
} from './dto/game.dto';
import { GameEntity } from '../domain/entities/game.entity';
import {
  GameSessionEntity,
  GeneratedTriviaQuestion,
  GeneratedTriviaResults,
} from '../domain/entities/game-session.entity';

interface GeneratedTriviaContent {
  category: string;
  imageQuery?: string;
  questions: GeneratedTriviaQuestion[];
  results: GeneratedTriviaResults;
}

@Injectable()
export class GameService {
  private readonly logger = new Logger(GameService.name);

  constructor(
    @InjectDataSource() private readonly dataSource: DataSource,
    private readonly geminisService: GeminiService,
    private readonly serperImageService: SerperImageService,
  ) {}

  async create(
    dto: CreateGameDto,
    userId: string,
  ): Promise<CreateGameResponseDto> {
    const { topic, language } = dto;
    const masterPrompt = `Use your internal Google Search tool to gather up-to-date, verified facts about the topic: "${topic}".

            STRICT RULES:
            1. LANGUAGE: All generated text MUST be in ${language || 'the exact language of the provided topic'}.
            2. FORMAT: Output ONLY valid JSON. No markdown, no intro, no outro.
            3. CONTENT: Generate exactly 10 questions. Each question MUST have exactly 5 options (1 correct, 4 incorrect).

            JSON SCHEMA TO FILL:
            {
                "category": "Broad category of the topic",
                "imageQuery": "Highly specific search query to fetch a background image of the topic",
                "questions": [
                    {
                    "question": "The trivia question",
                    "options": [
                        {
                        "text": "The option text",
                        "isCorrect": boolean,
                        "explanation": "Brief justification of why this is correct or incorrect"
                        }
                    ]
                    }
                ],
                "results": {
                    "tier1": "Score 1-3: Funny/sarcastic negative feedback themed around the topic",
                    "tier2": "Score 4-5: Funny feedback saying they know a bit but lack focus, themed",
                    "tier3": "Score 6-8: Funny feedback praising them but noting they aren't a master yet, themed",
                    "tier4": "Score 9-10: Humorous ultimate praise, themed around the topic"
                }
            }
        `;

    try {
      const quizResponse =
        await this.geminisService.generateContent(masterPrompt);
      const quizData = this.parseTriviaContent(quizResponse);
      const imageUrl = await this.serperImageService.fetchImageForTopic(
        quizData.imageQuery || topic,
      );

      const session = await this.dataSource.manager.save(GameSessionEntity, {
        userId,
        topic,
        category: quizData.category,
        imageUrl,
        questions: quizData.questions,
        results: quizData.results,
        expiresAt: new Date(Date.now() + 30 * 60 * 1000),
        completedAt: null,
      });

      return {
        sessionId: session.id,
        category: quizData.category,
        questions: quizData.questions.map((question) => ({
          question: question.question,
          options: question.options.map((option) => ({
            text: option.text,
            isCorrect: option.isCorrect,
            explanation: option.explanation,
          })),
        })),
        results: quizData.results,
        imageUrl,
      };
    } catch (error: unknown) {
      if (error instanceof BadRequestException) throw error;
      this.logger.error(
        `Error creating game: ${error instanceof Error ? error.message : 'unknown error'}`,
      );
      throw new BadGatewayException('Error creating game');
    }
  }

  async saveGame(
    saveDto: SaveGameDto,
    userId: string,
  ): Promise<SavedGameResponseDto> {
    try {
      const game = await this.dataSource.transaction(async (manager) => {
        const session = await manager.findOne(GameSessionEntity, {
          where: {
            id: saveDto.sessionId,
            userId,
          },
        });

        if (!session) throw new NotFoundException('Game session not found');
        if (session.completedAt) {
          throw new ConflictException('Game session already completed');
        }
        if (session.expiresAt.getTime() < Date.now()) {
          throw new GoneException('Game session expired');
        }

        const score = this.calculateScore(session.questions, saveDto.answers);
        const savedGame = await manager.save(GameEntity, {
          userId,
          gameSessionId: session.id,
          topic: session.topic,
          imageUrl: session.imageUrl,
          score,
        });

        session.completedAt = new Date();
        await manager.save(GameSessionEntity, session);

        return savedGame;
      });

      return plainToInstance(SavedGameResponseDto, game);
    } catch (error: unknown) {
      if (
        error instanceof NotFoundException ||
        error instanceof ConflictException ||
        error instanceof GoneException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      this.logger.error(
        `Error saving game: ${error instanceof Error ? error.message : 'unknown error'}`,
      );
      throw new BadRequestException('Failed to save game');
    }
  }

  private parseTriviaContent(rawContent: string): GeneratedTriviaContent {
    try {
      return this.validateTriviaContent(JSON.parse(rawContent));
    } catch (error: unknown) {
      throw new BadRequestException(
        `Invalid trivia content: ${error instanceof Error ? error.message : 'unknown error'}`,
      );
    }
  }

  private validateTriviaContent(content: unknown): GeneratedTriviaContent {
    if (!this.isObject(content)) throw new Error('root must be an object');

    const category = this.getRequiredString(content, 'category');
    const imageQuery = this.getOptionalString(content, 'imageQuery');
    const questions = (content as { questions?: unknown }).questions;
    const results = (content as { results?: unknown }).results;

    if (!Array.isArray(questions) || questions.length !== 10) {
      throw new Error('questions must contain exactly 10 items');
    }
    if (!this.isObject(results)) throw new Error('results must be an object');

    const parsedQuestions = questions.map((question, questionIndex) => {
      if (!this.isObject(question)) {
        throw new Error(`question ${questionIndex + 1} must be an object`);
      }

      const options = (question as { options?: unknown }).options;
      if (!Array.isArray(options) || options.length !== 5) {
        throw new Error(
          `question ${questionIndex + 1} must contain exactly 5 options`,
        );
      }

      const parsedOptions = options.map((option, optionIndex) => {
        if (!this.isObject(option)) {
          throw new Error(
            `option ${optionIndex + 1} in question ${questionIndex + 1} must be an object`,
          );
        }
        return {
          text: this.getRequiredString(option, 'text'),
          isCorrect: this.getRequiredBoolean(option, 'isCorrect'),
          explanation: this.getRequiredString(option, 'explanation'),
        };
      });

      if (parsedOptions.filter((option) => option.isCorrect).length !== 1) {
        throw new Error(
          `question ${questionIndex + 1} must have exactly one correct option`,
        );
      }

      return {
        question: this.getRequiredString(question, 'question'),
        options: parsedOptions,
      };
    });

    return {
      category,
      imageQuery,
      questions: parsedQuestions,
      results: {
        tier1: this.getRequiredString(results, 'tier1'),
        tier2: this.getRequiredString(results, 'tier2'),
        tier3: this.getRequiredString(results, 'tier3'),
        tier4: this.getRequiredString(results, 'tier4'),
      },
    };
  }

  private calculateScore(
    questions: GeneratedTriviaQuestion[],
    answers: number[],
  ): number {
    if (answers.length !== questions.length) {
      throw new BadRequestException('Answers length does not match questions');
    }

    return answers.reduce((score, selectedOptionIndex, questionIndex) => {
      const question = questions[questionIndex];
      const selectedOption = question.options[selectedOptionIndex];
      if (!selectedOption) {
        throw new BadRequestException('Answer index out of range');
      }
      return selectedOption.isCorrect ? score + 1 : score;
    }, 0);
  }

  private isObject(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
  }

  private getRequiredString(source: unknown, key: string): string {
    if (!this.isObject(source)) throw new Error(`${key} source is invalid`);
    const value = source[key];
    if (typeof value !== 'string' || value.trim() === '') {
      throw new Error(`${key} must be a non-empty string`);
    }
    return value.trim();
  }

  private getOptionalString(source: unknown, key: string): string | undefined {
    if (!this.isObject(source)) return undefined;
    const value = source[key];
    if (value === undefined || value === null) return undefined;
    if (typeof value !== 'string') throw new Error(`${key} must be a string`);
    return value.trim() || undefined;
  }

  private getRequiredBoolean(source: unknown, key: string): boolean {
    if (!this.isObject(source)) throw new Error(`${key} source is invalid`);
    const value = source[key];
    if (typeof value !== 'boolean') throw new Error(`${key} must be boolean`);
    return value;
  }
}
