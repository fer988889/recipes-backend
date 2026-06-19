jest.mock('firebase-admin/auth', () => ({
  getAuth: jest.fn(),
}));

import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PasetoGuard } from './peseto.guard';
import { TokenService } from '../services/generate-token.service';
import { UsersService } from 'src/modules/users/application/users.service';

function createContext(authorization?: string): ExecutionContext {
  return {
    getHandler: jest.fn(),
    getClass: jest.fn(),
    switchToHttp: () => ({
      getRequest: () => ({
        headers: authorization ? { authorization } : {},
      }),
    }),
  } as unknown as ExecutionContext;
}

describe('PasetoGuard', () => {
  const tokenService = {
    verifyToken: jest.fn(),
  } as unknown as jest.Mocked<TokenService>;
  const reflector = {
    getAllAndOverride: jest.fn(() => false),
  } as unknown as jest.Mocked<Reflector>;
  const usersService = {
    getById: jest.fn(),
  } as unknown as jest.Mocked<UsersService>;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('rejects requests without bearer token', async () => {
    const guard = new PasetoGuard(tokenService, reflector, usersService);

    await expect(guard.canActivate(createContext())).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });

  it('rejects invalid tokens', async () => {
    tokenService.verifyToken.mockResolvedValue(null);
    const guard = new PasetoGuard(tokenService, reflector, usersService);

    await expect(
      guard.canActivate(createContext('Bearer invalid')),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('rejects valid tokens for missing users', async () => {
    tokenService.verifyToken.mockResolvedValue({
      userId: '11898618-005b-43d8-825b-9687de84814d',
    });
    usersService.getById.mockRejectedValue(new Error('not found'));
    const guard = new PasetoGuard(tokenService, reflector, usersService);

    await expect(
      guard.canActivate(createContext('Bearer token')),
    ).rejects.toThrow();
  });
});
