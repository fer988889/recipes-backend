import { ApiProperty } from '@nestjs/swagger';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { RecipeEntity } from './recipe.entity';

@Entity({ name: 'recipe_ingredients', schema: 'recipes' })
export class RecipeIngredientEntity {
  @ApiProperty({ example: 'uuid-v4' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'recipe_id', type: 'uuid' })
  recipeId: string;

  @ApiProperty({ example: 'Harina' })
  @Column({ type: 'varchar', length: 200 })
  name: string;

  @ApiProperty({ example: '500' })
  @Column({ type: 'varchar', length: 50, nullable: true })
  quantity: string;

  @ApiProperty({ example: 'gramos' })
  @Column({ type: 'varchar', length: 50, nullable: true })
  unit: string;

  @ApiProperty({ example: false })
  @Column({ name: 'is_optional', type: 'boolean', default: false })
  isOptional: boolean;

  @ManyToOne(() => RecipeEntity, (recipe) => recipe.ingredients, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'recipe_id' })
  recipe: RecipeEntity;
}
