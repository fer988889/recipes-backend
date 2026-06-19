DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'cook_session_status' AND typnamespace = 'recipes'::regnamespace) THEN
        CREATE TYPE recipes.cook_session_status AS ENUM ('active', 'paused', 'completed', 'abandoned');
    END IF;
END$$;

CREATE TABLE IF NOT EXISTS recipes.cook_sessions (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users.users(id) ON DELETE CASCADE,
    recipe_id UUID NOT NULL REFERENCES recipes.recipes(id) ON DELETE CASCADE,
    status recipes.cook_session_status NOT NULL DEFAULT 'active',
    started_at TIMESTAMP NOT NULL DEFAULT now(),
    completed_at TIMESTAMP,
    checked_ingredients JSONB NOT NULL DEFAULT '[]'::jsonb,
    completed_steps JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE INDEX IF NOT EXISTS IDX_COOK_SESSIONS_USER ON recipes.cook_sessions (user_id);
CREATE INDEX IF NOT EXISTS IDX_COOK_SESSIONS_STATUS ON recipes.cook_sessions (user_id, status);

CREATE UNIQUE INDEX IF NOT EXISTS IDX_UNIQUE_ACTIVE_COOK_SESSION 
ON recipes.cook_sessions (user_id, recipe_id) 
WHERE status IN ('active', 'paused');

CREATE TABLE IF NOT EXISTS recipes.recipe_completions (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users.users(id) ON DELETE CASCADE,
    recipe_id UUID NOT NULL REFERENCES recipes.recipes(id) ON DELETE CASCADE,
    session_id UUID NOT NULL UNIQUE REFERENCES recipes.cook_sessions(id) ON DELETE CASCADE,
    xp_awarded INTEGER NOT NULL DEFAULT 0,
    ai_score INTEGER,
    ai_feedback JSONB,
    photo_url VARCHAR(500),
    completed_at TIMESTAMP NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS IDX_COMPLETIONS_USER ON recipes.recipe_completions (user_id);
CREATE INDEX IF NOT EXISTS IDX_COMPLETIONS_RECIPE ON recipes.recipe_completions (user_id, recipe_id);
