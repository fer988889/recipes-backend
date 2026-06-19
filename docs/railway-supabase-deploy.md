# Railway + Supabase Deploy Checklist

## 1. Prepare Supabase

Run these SQL files in the Supabase SQL Editor, in order:

1. `src/database/schemas/01-users.sql`
2. `src/database/schemas/02.games.sql`

The scripts are intended to be idempotent for the initial test server.

## 2. Configure Railway variables

Copy `.env.example` into Railway variables and fill real values:

- `NODE_ENV=production`
- `PORT` can be omitted if Railway injects it, but the app supports it.
- `DB_HOST`, `DB_PORT`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`
- `DB_SSL=true`
- `DB_SSL_REJECT_UNAUTHORIZED=false` for Supabase pooler-style connections if needed.
- `CORS_ORIGINS` as comma-separated web origins. Native iOS does not need CORS.
- `SWAGGER_ENABLED=true` only on the test server if you want `/api/docs`.
- Firebase Admin variables.
- PASETO public/private keys.
- `GEMINI_API_KEY` and `SERPER_API_KEY`.

## 3. Deploy

Railway should build with:

```bash
npm ci --omit=optional
npm run build
```

Runtime starts with:

```bash
node dist/main.js
```

## 4. Smoke test

After deploy, validate:

1. `POST /auth/login` returns `{ user, token }`.
2. `GET /users/me` returns `totalPoints`, `totalGames`, and `highscore`.
3. `POST /games/create` returns `sessionId` and does not expose `isCorrect`.
4. `POST /games/save` accepts `{ sessionId, answers }` and returns backend-calculated `score`.
