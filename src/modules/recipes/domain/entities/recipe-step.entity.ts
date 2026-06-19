import { ApiProperty } from '@nestjs/swagger';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { RecipeEntity } from './recipe.entity';

@Entity({ name: 'recipe_steps', schema: 'recipes' })
export class RecipeStepEntity {
  @ApiProperty({ example: 'uuid-v4' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'recipe_id', type: 'uuid' })
  recipeId: string;

  @ApiProperty({ example: 1 })
  @Column({ name: 'step_order', type: 'int' })
  stepOrder: number;

  @ApiProperty({ example: 'Precalentar el horno a 180°C' })
  @Column({ type: 'text' })
  instruction: string;

  @ApiProperty({ example: 600 })
  @Column({ name: 'timer_seconds', type: 'int', nullable: true })
  timerSeconds: number;

  @ApiProperty({ example: 'https://example.com/step1.jpg' })
  @Column({ name: 'media_url', type: 'varchar', length: 500, nullable: true })
  mediaUrl: string;

  @ManyToOne(() => RecipeEntity, (recipe) => recipe.steps, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'recipe_id' })
  recipe: RecipeEntity;
}
