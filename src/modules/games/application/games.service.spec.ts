import { BadRequestException, ConflictException } from '@nestjs/common';
import { DataSource, EntityManager } from 'typeorm';
import { GeminiService } from 'src/shared/services/gemini.service';
import { SerperImageService } from 'src/shared/services/serper-image.service';
import { GameService } from './games.service';
import { GameEntity } from '../domain/entities/game.entity';

const userId = '11898618-005b-43d8-825b-9687de84814d';

function createTriviaContent() {
  return {
    category: 'TV',
    imageQuery: 'The Simpsons poster',
    questions: Array.from({ length: 10 }, (_, questionIndex) => ({
      question: `Question ${questionIndex + 1}`,
      options: Array.from({ length: 5 }, (_, optionIndex) => ({
        text: `Option ${optionIndex + 1}`,
        isCorrect: optionIndex === 2,
        explanation: 'Because it is correct.',
      })),
    })),
    results: {
      tier1: 'Try again',
      tier2: 'Not bad',
      tier3: 'Good',
      tier4: 'Great',
    },
  };
}

describe('GameService', () => {
  const geminiService = {
    generateContent: jest.fn(),
  } as unknown as jest.Mocked<GeminiService>;
  const serperImageService = {
    fetchImageForTopic: jest.fn(),
  } as unknown as jest.Mocked<SerperImageService>;
  const saveMock = jest.fn();
  const findOneMock = jest.fn();
  const manager = {
    save: saveMock,
    findOne: findOneMock,
  } as unknown as jest.Mocked<EntityManager>;
  const dataSource = {
    manager,
    transaction: jest.fn((callback: (manager: EntityManager) => unknown) =>
      Promise.resolve(callback(manager)),
    ),
  } as unknown as jest.Mocked<DataSource>;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('creates a game session and returns instant feedback metadata', async () => {
    geminiService.generateContent.mockResolvedValue(
      JSON.stringify(createTriviaContent()),
    );
    serperImageService.fetchImageForTopic.mockResolvedValue(
      'https://example.com/image.jpg',
    );
    saveMock.mockResolvedValue({
      id: 'session-id',
    });

    const service = new GameService(
      dataSource,
      geminiService,
      serperImageService,
    );

    const result = await service.create({ topic: 'The Simpsons' }, userId);

    expect(result.sessionId).toBe('session-id');
    expect(result.questions).toHaveLength(10);
    expect(result.questions[0].options[0]).toEqual({
      text: 'Option 1',
      isCorrect: false,
      explanation: 'Because it is correct.',
    });
    expect(result.questions[0].options[2]).toEqual({
      text: 'Option 3',
      isCorrect: true,
      explanation: 'Because it is correct.',
    });
  });

  it('rejects invalid generated trivia content', async () => {
    geminiService.generateContent.mockResolvedValue('{}');
    const service = new GameService(
      dataSource,
      geminiService,
      serperImageService,
    );

    await expect(
      service.create({ topic: 'Bad data' }, userId),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('calculates score from stored correct answers', async () => {
    const trivia = createTriviaContent();
    findOneMock.mockResolvedValue({
      id: 'session-id',
      userId,
      topic: 'The Simpsons',
      imageUrl: 'https://example.com/image.jpg',
      questions: trivia.questions,
      expiresAt: new Date(Date.now() + 60000),
      completedAt: null,
    });
    saveMock.mockImplementation((entity, value) => {
      if (entity === GameEntity)
        return Promise.resolve({ id: 'game-id', ...value });
      return Promise.resolve(value);
    });

    const service = new GameService(
      dataSource,
      geminiService,
      serperImageService,
    );

    const result = await service.saveGame(
      { sessionId: 'session-id', answers: Array<number>(10).fill(2) },
      userId,
    );

    expect(result.score).toBe(10);
    expect(saveMock).toHaveBeenCalledWith(
      GameEntity,
      expect.objectContaining({ score: 10 }),
    );
  });

  it('rejects duplicate saves', async () => {
    findOneMock.mockResolvedValue({
      id: 'session-id',
      userId,
      expiresAt: new Date(Date.now() + 60000),
      completedAt: new Date(),
    });
    const service = new GameService(
      dataSource,
      geminiService,
      serperImageService,
    );

    await expect(
      service.saveGame(
        { sessionId: 'session-id', answers: Array<number>(10).fill(2) },
        userId,
      ),
    ).rejects.toBeInstanceOf(ConflictException);
  });
});
