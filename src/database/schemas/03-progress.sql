CREATE TABLE IF NOT EXISTS users.user_progress (
    user_id UUID PRIMARY KEY REFERENCES users.users(id) ON DELETE CASCADE,
    level INTEGER NOT NULL DEFAULT 1,
    xp_total INTEGER NOT NULL DEFAULT 0,
    streak_count INTEGER NOT NULL DEFAULT 0,
    last_activity_at TIMESTAMP
);

CREATE TABLE IF NOT EXISTS recipes.level_thresholds (
    level INTEGER PRIMARY KEY,
    xp_required INTEGER NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT now()
);

INSERT INTO recipes.level_thresholds (level, xp_required) VALUES
    (1, 0),
    (2, 100),
    (3, 250),
    (4, 450),
    (5, 700),
    (6, 1000),
    (7, 1400),
    (8, 1900),
    (9, 2500),
    (10, 3200)
ON CONFLICT (level) DO NOTHING;
