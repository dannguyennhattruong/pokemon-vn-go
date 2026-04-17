-- ==========================================
-- ACHIEVEMENT SYSTEM
-- ==========================================

CREATE TABLE IF NOT EXISTS achievements (
    id SERIAL PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    name_vn VARCHAR(200) NOT NULL,
    description TEXT,
    category VARCHAR(30) NOT NULL, -- catch, battle, gym, explore, collection, social, special
    icon VARCHAR(10) DEFAULT '🏅',
    requirement_type VARCHAR(30) NOT NULL, -- total_catches, total_battles, total_badges, pokedex_count, level, gold, shiny_count, evolve_count
    requirement_value INTEGER NOT NULL,
    reward_gold INTEGER DEFAULT 0,
    reward_xp INTEGER DEFAULT 0,
    frame VARCHAR(30) -- avatar frame reward: bronze, silver, gold, diamond, legendary
);

CREATE TABLE IF NOT EXISTS player_achievements (
    id SERIAL PRIMARY KEY,
    player_id INTEGER REFERENCES players(id) ON DELETE CASCADE,
    achievement_id INTEGER REFERENCES achievements(id),
    earned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(player_id, achievement_id)
);

ALTER TABLE players ADD COLUMN IF NOT EXISTS avatar_frame VARCHAR(30) DEFAULT 'none';
ALTER TABLE players ADD COLUMN IF NOT EXISTS total_evolves INTEGER NOT NULL DEFAULT 0;
ALTER TABLE players ADD COLUMN IF NOT EXISTS total_shinies INTEGER NOT NULL DEFAULT 0;

-- ==========================================
-- SEED ACHIEVEMENTS (50+)
-- ==========================================

INSERT INTO achievements (name, name_vn, description, category, icon, requirement_type, requirement_value, reward_gold, reward_xp, frame) VALUES
-- Catch milestones
('First Catch', 'Bat Dau Hanh Trinh', 'Bat quai vat dau tien', 'catch', '🎯', 'total_catches', 1, 50, 50, NULL),
('Collector', 'Nguoi Suu Tam', 'Bat 10 quai vat', 'catch', '🎯', 'total_catches', 10, 100, 100, NULL),
('Hunter', 'Tho San', 'Bat 50 quai vat', 'catch', '🎯', 'total_catches', 50, 300, 200, 'bronze'),
('Master Hunter', 'Tho San Bac Thay', 'Bat 100 quai vat', 'catch', '🎯', 'total_catches', 100, 500, 300, 'silver'),
('Legend Hunter', 'Tho San Huyen Thoai', 'Bat 500 quai vat', 'catch', '🎯', 'total_catches', 500, 2000, 1000, 'gold'),
('Pokemon Master', 'Bac Thay Pokemon', 'Bat 1000 quai vat', 'catch', '🎯', 'total_catches', 1000, 5000, 2000, 'diamond'),

-- Battle milestones
('First Victory', 'Chien Thang Dau Tien', 'Thang tran dau tien', 'battle', '⚔️', 'total_battles', 1, 50, 50, NULL),
('Warrior', 'Chien Binh', 'Thang 10 tran', 'battle', '⚔️', 'total_battles', 10, 100, 100, NULL),
('Champion', 'Vo Dich', 'Thang 50 tran', 'battle', '⚔️', 'total_battles', 50, 300, 200, 'bronze'),
('Arena King', 'Vua Dau Truong', 'Thang 100 tran', 'battle', '⚔️', 'total_battles', 100, 500, 300, 'silver'),
('War God', 'Than Chien Tranh', 'Thang 500 tran', 'battle', '⚔️', 'total_battles', 500, 2000, 1000, 'gold'),

-- Gym badges
('First Badge', 'Huy Chuong Dau Tien', 'Nhan huy chuong dau tien', 'gym', '🏟️', 'total_badges', 1, 200, 100, NULL),
('Badge Collector', 'Suu Tam Huy Chuong', 'Nhan 4 huy chuong', 'gym', '🏟️', 'total_badges', 4, 500, 300, 'silver'),
('All Badges', 'Toan Bo Huy Chuong', 'Nhan tat ca 8 huy chuong', 'gym', '🏟️', 'total_badges', 8, 2000, 1000, 'gold'),

-- Level milestones
('Lv.5', 'Dat Level 5', 'Dat level 5', 'special', '⭐', 'level', 5, 100, 0, NULL),
('Lv.10', 'Dat Level 10', 'Dat level 10', 'special', '⭐', 'level', 10, 200, 0, 'bronze'),
('Lv.20', 'Dat Level 20', 'Dat level 20', 'special', '⭐', 'level', 20, 500, 0, 'silver'),
('Lv.50', 'Dat Level 50', 'Dat level 50', 'special', '⭐', 'level', 50, 2000, 0, 'gold'),
('Lv.100', 'Dat Level 100', 'Dat level 100', 'special', '⭐', 'level', 100, 5000, 0, 'legendary'),

-- Gold milestones
('First Gold', 'Dong Vang Dau Tien', 'Co 100 Gold', 'special', '🪙', 'gold', 100, 0, 50, NULL),
('Rich', 'Nguoi Giau', 'Co 1000 Gold', 'special', '🪙', 'gold', 1000, 0, 100, NULL),
('Millionaire', 'Trieu Phu', 'Co 10000 Gold', 'special', '🪙', 'gold', 10000, 0, 500, 'gold'),

-- Shiny
('Shiny Hunter', 'San Shiny', 'Bat 1 quai vat Shiny', 'special', '✨', 'shiny_count', 1, 500, 200, NULL),
('Shiny Master', 'Bac Thay Shiny', 'Bat 10 quai vat Shiny', 'special', '✨', 'shiny_count', 10, 2000, 500, 'diamond'),

-- Evolution
('First Evolution', 'Tien Hoa Dau Tien', 'Tien hoa quai vat dau tien', 'collection', '🔄', 'evolve_count', 1, 200, 100, NULL),
('Evolution Master', 'Bac Thay Tien Hoa', 'Tien hoa 10 quai vat', 'collection', '🔄', 'evolve_count', 10, 1000, 500, 'silver');

-- ==========================================
-- DAY/NIGHT + WEATHER
-- ==========================================
-- No DB changes needed - handled in frontend + spawn logic
