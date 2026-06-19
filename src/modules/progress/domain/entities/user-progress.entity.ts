import { ApiProperty } from '@nestjs/swagger';
import { Entity, Column, PrimaryColumn, JoinColumn, OneToOne } from 'typeorm';
import { UserEntity } from 'src/modules/users/domain/entities/user.entity';

@Entity({ name: 'user_progress', schema: 'users' })
export class UserProgressEntity {
  @ApiProperty({ example: 'uuid-v4' })
  @PrimaryColumn({ name: 'user_id', type: 'uuid' })
  userId: string;

  @ApiProperty({ example: 1 })
  @Column({ type: 'int', default: 1 })
  level: number;

  @ApiProperty({ example: 0 })
  @Column({ name: 'xp_total', type: 'int', default: 0 })
  xpTotal: number;

  @ApiProperty({ example: 3 })
  @Column({ name: 'streak_count', type: 'int', default: 0 })
  streakCount: number;

  @ApiProperty({ example: '2026-06-19T00:00:00.000Z' })
  @Column({ name: 'last_activity_at', type: 'timestamp', nullable: true })
  lastActivityAt: Date;

  @OneToOne(() => UserEntity)
  @JoinColumn({ name: 'user_id' })
  user: UserEntity;
}
