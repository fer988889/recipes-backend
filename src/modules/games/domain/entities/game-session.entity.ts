import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { UserEntity } from 'src/modules/users/domain/entities/user.entity';

export interface GeneratedTriviaOption {
  text: string;
  isCorrect: boolean;
  explanation: string;
}

export interface GeneratedTriviaQuestion {
  question: string;
  options: GeneratedTriviaOption[];
}

export interface GeneratedTriviaResults {
  tier1: string;
  tier2: string;
  tier3: string;
  tier4: string;
}

@Entity({ name: 'game_sessions', schema: 'game' })
@Index('IDX_GAME_SESSION_USER_ID', ['userId'])
export class GameSessionEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'user_id', type: 'uuid' })
  userId: string;

  @Column({ name: 'topic', type: 'varchar', length: 100 })
  topic: string;

  @Column({ name: 'category', type: 'varchar', length: 100 })
  category: string;

  @Column({ name: 'image_url', type: 'varchar', length: 2048 })
  imageUrl: string;

  @Column({ name: 'questions', type: 'jsonb' })
  questions: GeneratedTriviaQuestion[];

  @Column({ name: 'results', type: 'jsonb' })
  results: GeneratedTriviaResults;

  @Column({ name: 'expires_at', type: 'timestamp' })
  expiresAt: Date;

  @Column({ name: 'completed_at', type: 'timestamp', nullable: true })
  completedAt: Date | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @ManyToOne(() => UserEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: UserEntity;
}
