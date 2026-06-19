import { Exclude, Expose } from 'class-transformer';
import { ApiProperty, OmitType } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';
import { UserEntity } from '../../domain/entities/user.entity';

@Exclude()
export class UserDto extends UserEntity {
  @Expose()
  @ApiProperty({ default: '11898618-005b-43d8-825b-9687de84814d' })
  declare id: string;

  @Expose()
  @ApiProperty({ default: 'User name' })
  declare name: string;

  @Expose()
  @ApiProperty({ default: '123456789' })
  declare firebaseUid: string;

  @Expose()
  @ApiProperty({ default: 'example@example.com' })
  declare email: string;

  @Expose()
  @ApiProperty({ default: 'https://example.com/photo.jpg' })
  declare photoUrl: string;
}

export class GetUserDto extends OmitType(UserDto, [
  'createdAt',
  'firebaseUid',
] as const) {
  @Exclude()
  declare createdAt: Date;

  @Exclude()
  declare firebaseUid: string;
}

export class RegisterDto {
  @ApiProperty({ description: 'El token de Firebase', default: '123456789' })
  @IsString()
  @IsNotEmpty()
  firebaseToken: string;
}

export class MeDto extends OmitType(UserDto, [
  'createdAt',
  'firebaseUid',
] as const) {
  @Exclude()
  declare createdAt: Date;

  @Exclude()
  declare firebaseUid: string;

  @Expose()
  @ApiProperty({ default: 100 })
  declare totalPoints: number;

  @Expose()
  @ApiProperty({ default: 10 })
  declare totalGames: number;

  @Expose()
  @ApiProperty({ default: 8 })
  declare highscore: number;
}
