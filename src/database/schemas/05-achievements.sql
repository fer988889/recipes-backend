CREATE TABLE IF NOT EXISTS recipes.achievements (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    code VARCHAR(50) NOT NULL UNIQUE,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    icon VARCHAR(100),
    xp_bonus INTEGER NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS IDX_ACHIEVEMENTS_CODE ON recipes.achievements (code);

CREATE TABLE IF NOT EXISTS users.user_achievements (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users.users(id) ON DELETE CASCADE,
    achievement_id UUID NOT NULL REFERENCES recipes.achievements(id) ON DELETE CASCADE,
    unlocked_at TIMESTAMP NOT NULL DEFAULT now(),
    UNIQUE (user_id, achievement_id)
);

CREATE INDEX IF NOT EXISTS IDX_USER_ACHIEVEMENTS_USER ON users.user_achievements (user_id);

--- Initial data insert in achievements ----
INSERT INTO recipes.achievements (code, name, description, icon, xp_bonus) VALUES
    ('FIRST_RECIPE', 'Primera Receta', '¡Completaste tu primera receta!', '🍳', 50),
    ('STREAK_7', 'Racha de 7 días', '¡7 días consecutivos cocinando!', '🔥', 100),
    ('RECIPES_10', '10 Recetas', '¡Completaste 10 recetas!', '🏆', 150),
    ('CHEF_INTERMEDIATE', 'Chef Intermedio', '¡Alcanzaste el nivel 3!', '👨‍🍳', 200)
ON CONFLICT (code) DO NOTHING;
