import { ApiProperty } from '@nestjs/swagger';
import { Entity, PrimaryColumn, Column } from 'typeorm';

@Entity({ name: 'level_thresholds', schema: 'recipes' })
export class LevelThresholdEntity {
  @ApiProperty({ example: 1 })
  @PrimaryColumn({ type: 'int' })
  level: number;

  @ApiProperty({ example: 0 })
  @Column({ name: 'xp_required', type: 'int' })
  xpRequired: number;

  @Column({ name: 'created_at', type: 'timestamp', default: () => 'now()' })
  createdAt: Date;
}
