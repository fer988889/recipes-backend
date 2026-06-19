import { ApiProperty } from '@nestjs/swagger';
import { Exclude, Expose, Transform } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  IsUUID,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

@Exclude()
export class CreateGameDto {
  @Expose()
  @ApiProperty({
    example: 'The Simpsons',
    description: 'Topic for the trivia game',
  })
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  topic: string;

  @Expose()
  @ApiProperty({
    example: 'spanish',
    description: 'Language for the trivia game',
    required: false,
  })
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @IsOptional()
  @MaxLength(30)
  language?: string;
}

export class OptionResponseDto {
  @ApiProperty({ example: 'Gege Akutami' })
  text: string;

  @ApiProperty({ example: true })
  isCorrect: boolean;

  @ApiProperty({ example: 'Gege Akutami is the creator of the series.' })
  explanation: string;
}

export class QuestionResponseDto {
  @ApiProperty({ example: 'Who is the author of Jujutsu Kaisen?' })
  question: string;

  @ApiProperty({ type: [OptionResponseDto] })
  options: OptionResponseDto[];
}

export class ResultsResponseDto {
  @ApiProperty({ example: 'Score 1-3: You need to study more!' })
  tier1: string;

  @ApiProperty({ example: 'Score 4-5: You know a bit but lack focus.' })
  tier2: string;

  @ApiProperty({ example: 'Score 6-8: Almost a master!' })
  tier3: string;

  @ApiProperty({ example: 'Score 9-10: You are the ultimate champion!' })
  tier4: string;
}

export class CreateGameResponseDto {
  @ApiProperty({ example: 'uuid-v4' })
  sessionId: string;

  @ApiProperty({ example: 'Anime y Manga' })
  category: string;

  @ApiProperty({ type: [QuestionResponseDto] })
  questions: QuestionResponseDto[];

  @ApiProperty({ type: ResultsResponseDto })
  results: ResultsResponseDto;

  @ApiProperty({
    example: 'https://m.media-amazon.com/images/I/81ZZj5dGzpS.jpg',
  })
  imageUrl: string;
}

@Exclude()
export class SaveGameDto {
  @Expose()
  @ApiProperty({ example: 'uuid-v4' })
  @IsUUID()
  sessionId: string;

  @Expose()
  @ApiProperty({
    example: [0, 2, 1, 4, 3, 0, 1, 2, 3, 4],
    description: 'Selected option indexes for the generated questions.',
  })
  @IsArray()
  @ArrayMinSize(10)
  @ArrayMaxSize(10)
  @IsInt({ each: true })
  @Min(0, { each: true })
  @Max(4, { each: true })
  answers: number[];
}

export class SavedGameResponseDto extends SaveGameDto {
  @ApiProperty({ example: 'uuid-v4' })
  @Expose()
  declare id: string;

  @ApiProperty({ example: 'Science' })
  @Expose()
  declare topic: string;

  @ApiProperty({ example: 'https://example.com/image.jpg' })
  @Expose()
  @IsUrl()
  declare imageUrl: string;

  @ApiProperty({ example: 8 })
  @Expose()
  declare score: number;

  @Exclude()
  declare sessionId: string;

  @Exclude()
  declare answers: number[];

  @Exclude()
  declare userId: string;

  @Exclude()
  declare gameSessionId: string | null;

  @Exclude()
  declare createdAt: Date;
}
