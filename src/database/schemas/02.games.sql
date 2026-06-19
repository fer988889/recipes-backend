CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE SCHEMA IF NOT EXISTS "game";

CREATE TABLE IF NOT EXISTS "game"."game_sessions" (
    "id" UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    "user_id" UUID REFERENCES users.users(id) NOT NULL ON DELETE CASCADE,
    "topic" VARCHAR(100) NOT NULL CHECK (char_length(trim("topic")) > 0),
    "category" VARCHAR(100) NOT NULL CHECK (char_length(trim("category")) > 0),
    "image_url" VARCHAR(2048) NOT NULL,
    "questions" JSONB NOT NULL,
    "results" JSONB NOT NULL,
    "expires_at" TIMESTAMP NOT NULL,
    "completed_at" TIMESTAMP,
    "created_at" TIMESTAMP NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS "IDX_GAME_SESSION_USER_ID" ON "game"."game_sessions" ("user_id");

CREATE TABLE IF NOT EXISTS "game"."games" (
    "id" UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    "user_id" UUID REFERENCES users.users(id) NOT NULL ON DELETE CASCADE,
    "game_session_id" UUID REFERENCES game.game_sessions(id) ON DELETE SET NULL,
    "topic" VARCHAR(100) NOT NULL,
    "image_url" VARCHAR(2048) NOT NULL,
    "score" INTEGER NOT NULL DEFAULT 0 CHECK ("score" >= 0 AND "score" <= 10),
    "created_at" TIMESTAMP NOT NULL DEFAULT now()
);

ALTER TABLE "game"."games"
    ADD COLUMN IF NOT EXISTS "game_session_id" UUID REFERENCES game.game_sessions(id) ON DELETE SET NULL;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conname = 'CHK_GAMES_SCORE_RANGE'
    ) THEN
        ALTER TABLE "game"."games"
            ADD CONSTRAINT "CHK_GAMES_SCORE_RANGE" CHECK ("score" >= 0 AND "score" <= 10) NOT VALID;
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conname = 'UQ_GAMES_GAME_SESSION_ID'
    ) THEN
        ALTER TABLE "game"."games"
            ADD CONSTRAINT "UQ_GAMES_GAME_SESSION_ID" UNIQUE ("game_session_id");
    END IF;
END $$;

CREATE OR REPLACE VIEW "game"."user_game_stats" AS
SELECT
    "user_id",
    COALESCE(SUM("score"), 0) AS "total_points",
    COUNT("games"."id") AS "total_games",
    COALESCE(MAX("score"), 0) AS "highscore"
FROM "game"."games"
GROUP BY "user_id";
