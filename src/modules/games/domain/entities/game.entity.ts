import { ApiProperty } from '@nestjs/swagger';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { UserEntity } from 'src/modules/users/domain/entities/user.entity';
import { GameSessionEntity } from './game-session.entity';

@Entity({ name: 'games', schema: 'game' })
@Index('IDX_GAME_USER_ID', ['userId'])
export class GameEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'user_id', type: 'uuid' })
  userId: string;

  @Column({
    name: 'game_session_id',
    type: 'uuid',
    nullable: true,
    unique: true,
  })
  gameSessionId: string | null;

  @ApiProperty({ example: 'Geography' })
  @Column({ name: 'topic', type: 'varchar', length: 100 })
  topic: string;

  @ApiProperty({ example: 'https://example.com/image.jpg' })
  @Column({ name: 'image_url', type: 'varchar', length: 2048 })
  imageUrl: string;

  @ApiProperty({ example: 150 })
  @Column({ name: 'score', type: 'int', default: 0 })
  score: number;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @ManyToOne(() => UserEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: UserEntity;

  @ManyToOne(() => GameSessionEntity, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'game_session_id' })
  session: GameSessionEntity | null;
}
