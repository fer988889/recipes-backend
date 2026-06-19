import {
  ViewEntity,
  ViewColumn,
  DataSource,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { GameEntity } from './game.entity';
import { UserEntity } from 'src/modules/users/domain/entities/user.entity';

@ViewEntity({
  schema: 'game',
  name: 'user_game_stats',
  expression: (dataSource: DataSource) =>
    dataSource
      .createQueryBuilder()
      .select('games.user_id', 'user_id')
      .addSelect('COALESCE(SUM(games.score), 0)', 'total_points')
      .addSelect('COUNT(games.id)', 'total_games')
      .addSelect('COALESCE(MAX(games.score), 0)', 'highscore')
      .from(GameEntity, 'games')
      .groupBy('games.user_id'),
})
export class UserGameStatsViewEntity {
  @ViewColumn({ name: 'user_id' })
  userId: string;

  @ViewColumn({ name: 'total_points' })
  totalPoints: number;

  @ViewColumn({ name: 'total_games' })
  totalGames: number;

  @ViewColumn({ name: 'highscore' })
  highscore: number;

  @ManyToOne(() => UserEntity, (user) => user)
  @JoinColumn({ name: 'user_id' })
  user: UserEntity;
}
