import { Injectable, Logger } from '@nestjs/common';
import { V4 } from 'paseto';
import { createPublicKey } from 'crypto';
import { ConfigService } from '@nestjs/config';

export interface PasetoPayload {
  userId: string;
}

@Injectable()
export class TokenService {
  private readonly logger = new Logger(TokenService.name);
  private readonly publicKey: string;

  constructor(private readonly configService: ConfigService) {
    const rawKey = this.configService.getOrThrow<string>('PASETO_PUBLIC_KEY');
    this.publicKey = rawKey
      .trim()
      .replace(/^["']|["']$/g, '')
      .replace(/\\n/g, '\n');
  }

  async verifyToken(token: string): Promise<PasetoPayload | null> {
    try {
      const payload = await V4.verify(token, createPublicKey(this.publicKey));

      if (typeof payload.userId !== 'string') return null;
      return { userId: payload.userId };
    } catch (error: unknown) {
      this.logger.warn(
        `Paseto verification failed: ${error instanceof Error ? error.message : 'unknown error'}`,
      );
      return null;
    }
  }
}
