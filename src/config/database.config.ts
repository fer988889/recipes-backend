import { ConfigService } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';

export const getDatabaseConfig = (
  configService: ConfigService,
): TypeOrmModuleOptions => ({
  type: 'postgres',
  host: configService.getOrThrow<string>('DB_HOST'),
  port: configService.getOrThrow<number>('DB_PORT'),
  username: configService.getOrThrow<string>('POSTGRES_USER'),
  password: configService.getOrThrow<string>('POSTGRES_PASSWORD'),
  database: configService.getOrThrow<string>('POSTGRES_DB'),
  autoLoadEntities: true,
  synchronize: false,
  ssl: configService.getOrThrow<string>('DB_SSL') === 'true',
  extra:
    configService.getOrThrow<string>('DB_SSL') === 'true'
      ? {
        ssl: {
          rejectUnauthorized:
            configService.getOrThrow<string>('DB_SSL_REJECT_UNAUTHORIZED') ===
            'true',
        },
      }
      : {},
});
