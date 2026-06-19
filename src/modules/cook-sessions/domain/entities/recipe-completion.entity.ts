import { ApiProperty } from '@nestjs/swagger';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { RecipeEntity } from 'src/modules/recipes/domain/entities/recipe.entity';
import { CookSessionEntity } from './cook-session.entity';

@Entity({ name: 'recipe_completions', schema: 'recipes' })
export class RecipeCompletionEntity {
  @ApiProperty({ example: 'uuid-v4' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ example: 'uuid-v4' })
  @Column({ name: 'user_id', type: 'uuid' })
  userId: string;

  @ApiProperty({ example: 'uuid-v4' })
  @Column({ name: 'recipe_id', type: 'uuid' })
  recipeId: string;

  @ApiProperty({ example: 'uuid-v4' })
  @Column({ name: 'session_id', type: 'uuid', unique: true })
  sessionId: string;

  @ApiProperty({ example: 100 })
  @Column({ name: 'xp_awarded', type: 'int', default: 0 })
  xpAwarded: number;

  @ApiProperty({ example: 8 })
  @Column({ name: 'ai_score', type: 'int', nullable: true })
  aiScore: number;

  @ApiProperty({ example: { summary: '¡Excelente!', tips: ['Más sal'] } })
  @Column({ name: 'ai_feedback', type: 'jsonb', nullable: true })
  aiFeedback: Record<string, any>;

  @ApiProperty({ example: 'https://example.com/photo.jpg' })
  @Column({ name: 'photo_url', type: 'varchar', length: 500, nullable: true })
  photoUrl: string;

  @Column({ name: 'completed_at', type: 'timestamp', default: () => 'now()' })
  completedAt: Date;

  @ManyToOne(() => RecipeEntity)
  @JoinColumn({ name: 'recipe_id' })
  recipe: RecipeEntity;

  @ManyToOne(() => CookSessionEntity)
  @JoinColumn({ name: 'session_id' })
  session: CookSessionEntity;
}
