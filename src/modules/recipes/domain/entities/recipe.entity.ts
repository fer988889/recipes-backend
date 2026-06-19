import { ApiProperty } from '@nestjs/swagger';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { RecipeIngredientEntity } from './recipe-ingredient.entity';
import { RecipeStepEntity } from './recipe-step.entity';

export enum RecipeDifficulty {
  EASY = 'easy',
  INTERMEDIATE = 'intermediate',
  HARD = 'hard',
  CHEF = 'chef',
}

export enum RecipeStatus {
  DRAFT = 'draft',
  PUBLISHED = 'published',
  ARCHIVED = 'archived',
}

@Entity({ name: 'recipes', schema: 'recipes' })
export class RecipeEntity {
  @ApiProperty({ example: 'uuid-v4' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ example: 'Lasaña Clásica' })
  @Column({ type: 'varchar', length: 200 })
  title: string;

  @ApiProperty({ example: 'Una deliciosa lasaña con salsa bolognesa...' })
  @Column({ type: 'text', nullable: true })
  description: string;

  @ApiProperty({ example: 'intermediate', enum: RecipeDifficulty })
  @Column({ type: 'enum', enum: RecipeDifficulty, default: RecipeDifficulty.EASY })
  difficulty: RecipeDifficulty;

  @ApiProperty({ example: 0 })
  @Column({ name: 'level_required', type: 'int', default: 0 })
  levelRequired: number;

  @ApiProperty({ example: 100 })
  @Column({ name: 'xp_reward', type: 'int', default: 50 })
  xpReward: number;

  @ApiProperty({ example: 45 })
  @Column({ name: 'estimated_minutes', type: 'int', nullable: true })
  estimatedMinutes: number;

  @ApiProperty({ example: 'https://example.com/lasagna.jpg' })
  @Column({ name: 'image_url', type: 'varchar', length: 500, nullable: true })
  imageUrl: string;

  @ApiProperty({ example: false })
  @Column({ name: 'is_premium', type: 'boolean', default: false })
  isPremium: boolean;

  @ApiProperty({ example: 'published', enum: RecipeStatus })
  @Column({ type: 'enum', enum: RecipeStatus, default: RecipeStatus.DRAFT })
  status: RecipeStatus;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
  updatedAt: Date;

  @OneToMany(() => RecipeIngredientEntity, (ingredient) => ingredient.recipe, {
    cascade: true,
  })
  ingredients: RecipeIngredientEntity[];

  @OneToMany(() => RecipeStepEntity, (step) => step.recipe, {
    cascade: true,
  })
  steps: RecipeStepEntity[];
}
