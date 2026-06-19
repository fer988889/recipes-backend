import { ApiProperty } from '@nestjs/swagger';
import { Exclude } from 'class-transformer';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

@Entity({ name: 'achievements', schema: 'recipes' })
export class AchievementEntity {
  @ApiProperty({ example: 'uuid-v4' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ example: 'FIRST_RECIPE' })
  @Column({ type: 'varchar', length: 50, unique: true })
  code: string;

  @ApiProperty({ example: 'Primera Receta' })
  @Column({ type: 'varchar', length: 100 })
  name: string;

  @ApiProperty({ example: '¡Completaste tu primera receta!' })
  @Column({ type: 'text', nullable: true })
  description: string;

  @ApiProperty({ example: '🍳' })
  @Column({ type: 'varchar', length: 100, nullable: true })
  icon: string;

  @ApiProperty({ example: 50 })
  @Column({ name: 'xp_bonus', type: 'int', default: 0 })
  xpBonus: number;

  @ApiProperty({ example: true })
  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive: boolean;

  @Exclude()
  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;
}
