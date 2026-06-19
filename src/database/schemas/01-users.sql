CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE SCHEMA IF NOT EXISTS "users";

CREATE TABLE IF NOT EXISTS "users"."users" (
    "id" UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    "firebase_uid" VARCHAR(128) NOT NULL CHECK (char_length(trim("firebase_uid")) > 0),
    "email" VARCHAR(255) NOT NULL CHECK ("email" ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'),
    "name" VARCHAR(100) NOT NULL CHECK (char_length(trim("name")) > 0),
    "photo_url" VARCHAR(255),
    "created_at" TIMESTAMP NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS "IDX_FIREBASE_UID" ON "users"."users" ("firebase_uid");
CREATE UNIQUE INDEX IF NOT EXISTS "IDX_EMAIL" ON "users"."users" ("email");
