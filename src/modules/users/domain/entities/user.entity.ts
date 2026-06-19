import { ApiProperty } from '@nestjs/swagger';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  Index,
} from 'typeorm';

@Entity({ name: 'users', schema: 'users' })
@Index('IDX_FIREBASE_UID', ['firebaseUid'], { unique: true })
@Index('IDX_EMAIL', ['email'], { unique: true })
export class UserEntity {
  @ApiProperty({ example: 'uuid-v4' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ example: 'firebase-uid-123' })
  @Column({ name: 'firebase_uid', type: 'varchar', length: 128 })
  firebaseUid: string;

  @ApiProperty({ example: 'user@example.com' })
  @Column({ type: 'varchar', length: 255 })
  email: string;

  @ApiProperty({ example: 'Carlos Lopez' })
  @Column({ name: 'name', type: 'varchar', length: 100 })
  name: string;

  @ApiProperty({ example: 'https://example.com/photo.jpg' })
  @Column({ name: 'photo_url', type: 'varchar', length: 255, nullable: true })
  photoUrl: string;

  @ApiProperty({ example: '2022-01-01T00:00:00.000Z' })
  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;
}
