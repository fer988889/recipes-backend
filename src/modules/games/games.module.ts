import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GameEntity } from './domain/entities/game.entity';
import { GameSessionEntity } from './domain/entities/game-session.entity';
import { UserGameStatsViewEntity } from './domain/entities/user-game-stats.view';
import { GameController } from './infrastructure/controllers/games.controller';
import { GameService } from './application/games.service';
import { UsersModule } from '../users/users.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      GameEntity,
      GameSessionEntity,
      UserGameStatsViewEntity,
    ]),
    UsersModule,
  ],
  providers: [GameService],
  exports: [GameService],
  controllers: [GameController],
})
export class GamesModule {}
