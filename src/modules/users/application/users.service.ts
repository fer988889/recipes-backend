import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { getAuth } from 'firebase-admin/auth';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { UserEntity } from '../domain/entities/user.entity';
import { EntityManager, Repository, DataSource } from 'typeorm';
import { GetUserDto, MeDto, UserDto } from './dto/users.dto';
import { plainToInstance } from 'class-transformer';
import { UserGameStatsViewEntity } from 'src/modules/games/domain/entities/user-game-stats.view';

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);
  constructor(
    @InjectRepository(UserEntity)
    private readonly usersEntity: Repository<UserEntity>,
    @InjectDataSource() private readonly dataSource: DataSource,
  ) {}

  async create(
    firebaseToken: string,
    client?: EntityManager,
  ): Promise<GetUserDto> {
    let userData: Partial<UserEntity>;

    try {
      const decodedToken = await getAuth().verifyIdToken(firebaseToken);
      const { uid, email, name, picture } = decodedToken;
      userData = {
        firebaseUid: uid,
        email: email,
        name: name || email?.split('@')[0] || 'Nuevo Usuario',
        photoUrl: picture,
      };
    } catch {
      throw new UnauthorizedException('Invalid firebaseToken');
    }

    if (client) {
      const user = await client.save(UserEntity, userData);
      return plainToInstance(GetUserDto, user);
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      const user = await queryRunner.manager.save(UserEntity, userData);
      await queryRunner.commitTransaction();
      return plainToInstance(GetUserDto, user);
    } catch (error: unknown) {
      await queryRunner.rollbackTransaction();
      if (this.isPostgresError(error, '23505')) {
        throw new BadRequestException('User already exists');
      }
      this.logger.error(error);
      throw new InternalServerErrorException('Error: user cant be created');
    } finally {
      await queryRunner.release();
    }
  }

  async getById(id: string): Promise<UserDto> {
    try {
      const user = await this.usersEntity.findOne({ where: { id } });
      if (!user) throw new NotFoundException('User not found');
      return plainToInstance(UserDto, user);
    } catch (error: unknown) {
      this.logger.error(error);
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('Error, cant get user');
    }
  }

  async getUserWithGamesStats(id: string): Promise<MeDto> {
    try {
      const user = await this.usersEntity.findOne({ where: { id } });
      if (!user) throw new NotFoundException('User not found');

      const stats = await this.dataSource
        .getRepository(UserGameStatsViewEntity)
        .findOne({ where: { userId: id } });

      const meData = {
        ...user,
        totalPoints: stats ? stats.totalPoints : 0,
        totalGames: stats ? stats.totalGames : 0,
        highscore: stats ? stats.highscore : 0,
      };

      return plainToInstance(MeDto, meData);
    } catch (error: unknown) {
      this.logger.error(error);
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('Error, cant get user');
    }
  }

  async findOneByFirebaseUid(firebaseUid: string): Promise<GetUserDto> {
    const dbClient = this.usersEntity;
    try {
      const user = await dbClient.findOne({
        where: { firebaseUid },
      });
      if (!user) throw new NotFoundException('User not found');
      return plainToInstance(GetUserDto, user);
    } catch (error: unknown) {
      this.logger.error(error);
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('Error, cant get user');
    }
  }

  private isPostgresError(error: unknown, code: string): boolean {
    return (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      (error as { code?: unknown }).code === code
    );
  }
}
