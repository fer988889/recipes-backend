import { ApiProperty } from '@nestjs/swagger';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { RecipeEntity } from 'src/modules/recipes/domain/entities/recipe.entity';
import { CookSessionStatus } from '../dto/cook-session.dto';

@Entity({ name: 'cook_sessions', schema: 'recipes' })
export class CookSessionEntity {
  @ApiProperty({ example: 'uuid-v4' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ example: 'uuid-v4' })
  @Column({ name: 'user_id', type: 'uuid' })
  userId: string;

  @ApiProperty({ example: 'uuid-v4' })
  @Column({ name: 'recipe_id', type: 'uuid' })
  recipeId: string;

  @ApiProperty({ example: CookSessionStatus.ACTIVE, enum: CookSessionStatus })
  @Column({ type: 'enum', enum: CookSessionStatus, default: CookSessionStatus.ACTIVE })
  status: CookSessionStatus;

  @ApiProperty({ example: '2026-06-19T00:00:00.000Z' })
  @Column({ name: 'started_at', type: 'timestamp', default: () => 'now()' })
  startedAt: Date;

  @ApiProperty({ example: '2026-06-19T01:00:00.000Z' })
  @Column({ name: 'completed_at', type: 'timestamp', nullable: true })
  completedAt: Date;

  @ApiProperty({ example: ['uuid-1', 'uuid-2'] })
  @Column({ name: 'checked_ingredients', type: 'jsonb', default: '[]' })
  checkedIngredients: string[];

  @ApiProperty({ example: ['uuid-1', 'uuid-2'] })
  @Column({ name: 'completed_steps', type: 'jsonb', default: '[]' })
  completedSteps: string[];

  @ManyToOne(() => RecipeEntity)
  @JoinColumn({ name: 'recipe_id' })
  recipe: RecipeEntity;
}
