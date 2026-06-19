import { InternalServerErrorException } from '@nestjs/common';

const REQUIRED_ENV_VARS = [
  'DB_HOST',
  'DB_PORT',
  'POSTGRES_USER',
  'POSTGRES_PASSWORD',
  'POSTGRES_DB',
  'PASETO_PUBLIC_KEY',
  'GEMINI_API_KEY',
  'SERPER_API_KEY',
] as const;

export function validateEnv(config: Record<string, unknown>) {
  const missing = REQUIRED_ENV_VARS.filter((key) => !config[key]);
  if (missing.length > 0) {
    throw new InternalServerErrorException(
      `Missing required environment variables: ${missing.join(', ')}`,
    );
  }

  const dbPort = Number(config.DB_PORT);
  if (!Number.isInteger(dbPort) || dbPort <= 0) {
    throw new InternalServerErrorException('DB_PORT must be a valid port');
  }

  return {
    ...config,
    DB_PORT: dbPort,
    NODE_ENV: config.NODE_ENV ?? 'development',
    DB_SSL: config.DB_SSL ?? 'true',
    DB_SSL_REJECT_UNAUTHORIZED: config.DB_SSL_REJECT_UNAUTHORIZED ?? 'false',
    SWAGGER_ENABLED: config.SWAGGER_ENABLED ?? 'false',
    PASETO_EXPIRES_IN: config.PASETO_EXPIRES_IN ?? '1h',
  };
}
