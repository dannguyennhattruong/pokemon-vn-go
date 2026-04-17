-- ==========================================
-- EGG SYSTEM
-- ==========================================

CREATE TABLE IF NOT EXISTS player_eggs (
    id SERIAL PRIMARY KEY,
    player_id INTEGER REFERENCES players(id) ON DELETE CASCADE,
    tier INTEGER NOT NULL DEFAULT 2, -- 2km, 5km, 10km
    monster_type_id INTEGER REFERENCES monster_types(id),
    distance_walked FLOAT NOT NULL DEFAULT 0, -- meters walked
    distance_required FLOAT NOT NULL, -- meters needed to hatch
    hatched BOOLEAN DEFAULT FALSE,
    obtained_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    hatched_at TIMESTAMP
);

-- ==========================================
-- LEADERBOARD (use players table, add stats)
-- ==========================================

ALTER TABLE players ADD COLUMN IF NOT EXISTS total_catches INTEGER NOT NULL DEFAULT 0;
ALTER TABLE players ADD COLUMN IF NOT EXISTS total_battles_won INTEGER NOT NULL DEFAULT 0;
ALTER TABLE players ADD COLUMN IF NOT EXISTS total_badges INTEGER NOT NULL DEFAULT 0;

-- Update existing counts
UPDATE players p SET
  total_catches = (SELECT COUNT(*) FROM player_monsters WHERE player_id = p.id),
  total_battles_won = (SELECT COUNT(*) FROM battles WHERE player_id = p.id AND won = TRUE),
  total_badges = (SELECT COUNT(*) FROM player_badges WHERE player_id = p.id);

-- ==========================================
-- EVENTS SYSTEM
-- ==========================================

CREATE TABLE IF NOT EXISTS events (
    id SERIAL PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    name_vn VARCHAR(200) NOT NULL,
    description TEXT,
    icon VARCHAR(10) DEFAULT '🎪',
    start_date TIMESTAMP NOT NULL,
    end_date TIMESTAMP NOT NULL,
    spawn_boost_type VARCHAR(50), -- monster type to boost, or NULL for all
    spawn_boost_multiplier FLOAT DEFAULT 2.0,
    xp_multiplier FLOAT DEFAULT 1.0,
    gold_multiplier FLOAT DEFAULT 1.0,
    featured_monster_ids INTEGER[], -- specific monsters to boost spawn
    is_active BOOLEAN DEFAULT TRUE
);

-- Seed events
INSERT INTO events (name, name_vn, description, icon, start_date, end_date, spawn_boost_type, spawn_boost_multiplier, xp_multiplier, gold_multiplier, featured_monster_ids) VALUES
('Tet Nguyen Dan 2027', 'Tet Nguyen Dan 2027', 'Mung Xuan moi! Rong va Lan xuat hien nhieu hon, XP x2, Gold x2. Chuc mung nam moi!', '🧧',
 '2027-01-25', '2027-02-08', 'fire', 3.0, 2.0, 2.0, ARRAY[1,7,9,15,21]),
('Gio To Hung Vuong', 'Le Gio To Hung Vuong', 'Tuong nho cong on dung nuoc. Chien Binh Au Lac xuat hien! XP x1.5', '🏛️',
 '2027-04-06', '2027-04-10', 'fire', 2.0, 1.5, 1.0, ARRAY[43]),
('Trung Thu', 'Tet Trung Thu', 'Dem Trung Thu huyen ao! Ma Den Long va Dom Dom bay khap noi. Gold x2', '🏮',
 '2026-09-21', '2026-09-25', 'spirit', 3.0, 1.0, 2.0, ARRAY[11,17,23]),
('Mua Bao Mien Trung', 'Mua Bao Mien Trung', 'Bao den! Ca Bao va Chim Bao xuat hien. Quai vat nuoc/gio tang manh.', '🌊',
 '2026-10-01', '2026-10-15', 'water', 2.5, 1.0, 1.5, ARRAY[12,30]),
('Ngay Nha Giao', 'Ngay Nha Giao Viet Nam 20/11', 'Ton su trong dao! Ghe Van Mieu nhan thuong dac biet. XP x3', '📚',
 '2026-11-18', '2026-11-22', NULL, 1.5, 3.0, 1.5, NULL);

-- ==========================================
-- FRIENDS & TRADE SYSTEM
-- ==========================================

ALTER TABLE players ADD COLUMN IF NOT EXISTS friend_code VARCHAR(8) UNIQUE;

-- Generate friend codes for existing players
UPDATE players SET friend_code = UPPER(SUBSTRING(MD5(id::text || 'pokemon_vn') FROM 1 FOR 8)) WHERE friend_code IS NULL;

CREATE TABLE IF NOT EXISTS friendships (
    id SERIAL PRIMARY KEY,
    player1_id INTEGER REFERENCES players(id) ON DELETE CASCADE,
    player2_id INTEGER REFERENCES players(id) ON DELETE CASCADE,
    status VARCHAR(20) DEFAULT 'pending', -- pending, accepted
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(player1_id, player2_id)
);

CREATE TABLE IF NOT EXISTS trades (
    id SERIAL PRIMARY KEY,
    from_player_id INTEGER REFERENCES players(id),
    to_player_id INTEGER REFERENCES players(id),
    from_monster_id INTEGER REFERENCES player_monsters(id),
    to_monster_id INTEGER REFERENCES player_monsters(id),
    status VARCHAR(20) DEFAULT 'pending', -- pending, accepted, rejected, cancelled
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ==========================================
-- BREEDING SYSTEM
-- ==========================================

CREATE TABLE IF NOT EXISTS breeding (
    id SERIAL PRIMARY KEY,
    player_id INTEGER REFERENCES players(id) ON DELETE CASCADE,
    parent1_id INTEGER REFERENCES player_monsters(id),
    parent2_id INTEGER REFERENCES player_monsters(id),
    result_monster_type_id INTEGER REFERENCES monster_types(id),
    started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    ready_at TIMESTAMP NOT NULL, -- when egg is ready
    collected BOOLEAN DEFAULT FALSE,
    result_is_shiny BOOLEAN DEFAULT FALSE
);
