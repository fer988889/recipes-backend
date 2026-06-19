CREATE SCHEMA IF NOT EXISTS recipes;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'recipe_difficulty' AND typnamespace = 'recipes'::regnamespace) THEN
        CREATE TYPE recipes.recipe_difficulty AS ENUM ('easy', 'intermediate', 'hard', 'chef');
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'recipe_status' AND typnamespace = 'recipes'::regnamespace) THEN
        CREATE TYPE recipes.recipe_status AS ENUM ('draft', 'published', 'archived');
    END IF;
END$$;

CREATE TABLE IF NOT EXISTS recipes.recipes (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    title VARCHAR(200) NOT NULL CHECK (char_length(trim(title)) > 0),
    description TEXT,
    difficulty recipes.recipe_difficulty NOT NULL DEFAULT 'easy',
    level_required INTEGER NOT NULL DEFAULT 0,
    xp_reward INTEGER NOT NULL,
    estimated_minutes INTEGER,
    image_url VARCHAR(500),
    is_premium BOOLEAN NOT NULL DEFAULT false,
    status recipes.recipe_status NOT NULL DEFAULT 'draft',
    created_at TIMESTAMP NOT NULL DEFAULT now(),
    updated_at TIMESTAMP NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS IDX_RECIPES_STATUS ON recipes.recipes (status);
CREATE INDEX IF NOT EXISTS IDX_RECIPES_DIFFICULTY ON recipes.recipes (difficulty);

CREATE OR REPLACE FUNCTION recipes.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS update_recipes_updated_at ON recipes.recipes;
CREATE TRIGGER update_recipes_updated_at
BEFORE UPDATE ON recipes.recipes
FOR EACH ROW
EXECUTE FUNCTION recipes.update_updated_at_column();

CREATE TABLE IF NOT EXISTS recipes.recipe_ingredients (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    recipe_id UUID NOT NULL REFERENCES recipes.recipes(id) ON DELETE CASCADE,
    name VARCHAR(200) NOT NULL CHECK (char_length(trim(name)) > 0),
    quantity VARCHAR(50),
    unit VARCHAR(50),
    is_optional BOOLEAN NOT NULL DEFAULT false
);

CREATE INDEX IF NOT EXISTS IDX_RECIPE_INGREDIENTS_RECIPE ON recipes.recipe_ingredients (recipe_id);

CREATE TABLE IF NOT EXISTS recipes.recipe_steps (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    recipe_id UUID NOT NULL REFERENCES recipes.recipes(id) ON DELETE CASCADE,
    step_order INTEGER NOT NULL,
    instruction TEXT NOT NULL,
    timer_seconds INTEGER,
    media_url VARCHAR(500)
);

CREATE INDEX IF NOT EXISTS IDX_RECIPE_STEPS_RECIPE ON recipes.recipe_steps (recipe_id);
