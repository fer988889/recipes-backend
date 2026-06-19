import { generateKeyPairSync } from 'crypto';
import { ConfigService } from '@nestjs/config';
import { TokenService } from './generate-token.service';
import { V4 } from 'paseto';

describe('TokenService', () => {
  let service: TokenService;
  let privateKeyPem: string;

  beforeEach(() => {
    const { privateKey, publicKey } = generateKeyPairSync('ed25519');
    privateKeyPem = privateKey.export({
      type: 'pkcs8',
      format: 'pem',
    }) as string;
    const publicKeyPem = publicKey.export({
      type: 'spki',
      format: 'pem',
    }) as string;

    const configService = {
      getOrThrow: jest.fn((key: string) => {
        if (key === 'PASETO_PUBLIC_KEY') {
          return publicKeyPem;
        }
        throw new Error(`Unexpected key ${key}`);
      }),
    } as unknown as ConfigService;

    service = new TokenService(configService);
  });

  it('verifies a signed payload', async () => {
    const token = await V4.sign(
      { userId: '11898618-005b-43d8-825b-9687de84814d' },
      privateKeyPem,
      { expiresIn: '1h' },
    );

    await expect(service.verifyToken(token)).resolves.toEqual({
      userId: '11898618-005b-43d8-825b-9687de84814d',
    });
  });

  it('rejects an invalid token', async () => {
    await expect(service.verifyToken('not-a-token')).resolves.toBeNull();
  });
});
