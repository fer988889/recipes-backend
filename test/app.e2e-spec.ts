jest.mock('firebase-admin/auth', () => ({
  getAuth: jest.fn(),
}));

import { INestApplication, UnauthorizedException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import request from 'supertest';
import { AuthController } from '../src/modules/auth/infrastructure/controllers/auth.controller';
import { FirebaseGuard } from '../src/modules/auth/infrastructure/guards/firebase.guard';
import { GameService } from '../src/modules/games/application/games.service';
import { GameController } from '../src/modules/games/infrastructure/controllers/games.controller';
import { UsersService } from '../src/modules/users/application/users.service';
import { UsersController } from '../src/modules/users/infrastructure/controllers/users.controller';
import { PasetoGuard } from '../src/shared/guards/peseto.guard';
import { TokenService } from '../src/shared/services/generate-token.service';

describe('TriviaGO API (e2e)', () => {
  let app: INestApplication;

  const user = {
    id: '11898618-005b-43d8-825b-9687de84814d',
    name: 'Tester',
    email: 'tester@example.com',
    photoUrl: null,
    totalPoints: 10,
    totalGames: 1,
    highscore: 10,
  };

  const usersService = {
    create: jest.fn(),
    findOneByFirebaseUid: jest.fn(),
    getUserWithGamesStats: jest.fn(),
  };
  const tokenService = {
    generateToken: jest.fn(),
  };
  const gameService = {
    create: jest.fn(),
    saveGame: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    usersService.create.mockResolvedValue(user);
    usersService.findOneByFirebaseUid.mockResolvedValue(user);
    usersService.getUserWithGamesStats.mockResolvedValue(user);
    tokenService.generateToken.mockResolvedValue('paseto-token');
    gameService.create.mockResolvedValue({
      sessionId: 'session-id',
      category: 'TV',
      questions: [
        {
          question: 'Question 1',
          options: [
            { text: 'A', isCorrect: true, explanation: 'Correct.' },
            { text: 'B', isCorrect: false, explanation: 'Incorrect.' },
          ],
        },
      ],
      results: {
        tier1: 'Try again',
        tier2: 'Not bad',
        tier3: 'Good',
        tier4: 'Great',
      },
      imageUrl: 'https://example.com/image.jpg',
    });
    gameService.saveGame.mockResolvedValue({
      id: 'game-id',
      topic: 'TV',
      imageUrl: 'https://example.com/image.jpg',
      score: 10,
    });

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [ThrottlerModule.forRoot([{ limit: 100, ttl: 60000 }])],
      controllers: [AuthController, UsersController, GameController],
      providers: [
        { provide: UsersService, useValue: usersService },
        { provide: TokenService, useValue: tokenService },
        { provide: GameService, useValue: gameService },
      ],
    })
      .overrideGuard(FirebaseGuard)
      .useValue({
        canActivate: (context) => {
          const request = context.switchToHttp().getRequest();
          request.firebaseUser = { uid: 'firebase-uid' };
          return true;
        },
      })
      .overrideGuard(PasetoGuard)
      .useValue({
        canActivate: (context) => {
          const request = context.switchToHttp().getRequest();
          if (request.headers.authorization !== 'Bearer test-token') {
            throw new UnauthorizedException();
          }
          request.user = user;
          return true;
        },
      })
      .overrideGuard(ThrottlerGuard)
      .useValue({ canActivate: () => true })
      .compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    await app?.close();
  });

  it('logs in with Firebase and returns a PASETO token', async () => {
    await request(app.getHttpServer())
      .post('/auth/login')
      .set('Authorization', 'Bearer firebase-token')
      .expect(200)
      .expect(({ body }) => {
        expect(body.token).toBe('paseto-token');
        expect(body.user.email).toBe('tester@example.com');
      });
  });

  it('returns the authenticated user profile with stats', async () => {
    await request(app.getHttpServer())
      .get('/users/me')
      .set('Authorization', 'Bearer test-token')
      .expect(200)
      .expect(({ body }) => {
        expect(body.totalPoints).toBe(10);
        expect(body.totalGames).toBe(1);
        expect(body.highscore).toBe(10);
      });
  });

  it('creates a game with instant answer feedback metadata', async () => {
    await request(app.getHttpServer())
      .post('/games/create')
      .set('Authorization', 'Bearer test-token')
      .send({ topic: 'The Simpsons' })
      .expect(201)
      .expect(({ body }) => {
        expect(body.sessionId).toBe('session-id');
        expect(body.questions[0].options[0]).toEqual({
          text: 'A',
          isCorrect: true,
          explanation: 'Correct.',
        });
      });
  });

  it('saves a game using answers instead of client score', async () => {
    await request(app.getHttpServer())
      .post('/games/save')
      .set('Authorization', 'Bearer test-token')
      .send({
        sessionId: '11898618-005b-43d8-825b-9687de84814d',
        answers: Array(10).fill(2),
      })
      .expect(201)
      .expect(({ body }) => {
        expect(body.score).toBe(10);
      });
  });

  it('rejects protected endpoints without token', async () => {
    await request(app.getHttpServer()).get('/users/me').expect(401);
  });
});
