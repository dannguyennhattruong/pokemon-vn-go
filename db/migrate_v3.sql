-- ==========================================
-- CURRENCY & ECONOMY SYSTEM
-- ==========================================

-- Add gold to players
ALTER TABLE players ADD COLUMN IF NOT EXISTS gold INTEGER NOT NULL DEFAULT 500;
ALTER TABLE players ADD COLUMN IF NOT EXISTS daily_streak INTEGER NOT NULL DEFAULT 0;
ALTER TABLE players ADD COLUMN IF NOT EXISTS last_daily TIMESTAMP;

-- Item types
CREATE TABLE IF NOT EXISTS item_types (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    name_vn VARCHAR(100) NOT NULL,
    description TEXT,
    category VARCHAR(30) NOT NULL, -- potion, booster, ball, special
    effect_type VARCHAR(30) NOT NULL, -- heal_hp, boost_atk, boost_def, boost_spd, boost_all, pokeball, level_up, incense
    effect_value INTEGER NOT NULL DEFAULT 0,
    price INTEGER NOT NULL DEFAULT 100,
    icon VARCHAR(10) NOT NULL DEFAULT '📦',
    rarity VARCHAR(20) NOT NULL DEFAULT 'common' -- common, rare, epic
);

-- Player item inventory
CREATE TABLE IF NOT EXISTS player_items (
    id SERIAL PRIMARY KEY,
    player_id INTEGER REFERENCES players(id) ON DELETE CASCADE,
    item_type_id INTEGER REFERENCES item_types(id),
    quantity INTEGER NOT NULL DEFAULT 1
);

-- Daily login log
CREATE TABLE IF NOT EXISTS daily_logins (
    id SERIAL PRIMARY KEY,
    player_id INTEGER REFERENCES players(id) ON DELETE CASCADE,
    login_date DATE NOT NULL DEFAULT CURRENT_DATE,
    streak INTEGER NOT NULL DEFAULT 1,
    gold_earned INTEGER NOT NULL DEFAULT 0,
    items_earned TEXT, -- JSON string of items
    UNIQUE(player_id, login_date)
);

-- Transaction log (for tracking economy)
CREATE TABLE IF NOT EXISTS transactions (
    id SERIAL PRIMARY KEY,
    player_id INTEGER REFERENCES players(id) ON DELETE CASCADE,
    type VARCHAR(30) NOT NULL, -- earn_catch, earn_battle, earn_pokestop, earn_daily, earn_sell, spend_shop
    amount INTEGER NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ==========================================
-- SEED ITEMS
-- ==========================================

INSERT INTO item_types (name, name_vn, description, category, effect_type, effect_value, price, icon, rarity) VALUES

-- Potions
('Small Potion', 'Thuoc Hoi Phuc Nho', 'Hoi phuc 30 HP cho quai vat sau tran dau', 'potion', 'heal_hp', 30, 50, '🧪', 'common'),
('Medium Potion', 'Thuoc Hoi Phuc Vua', 'Hoi phuc 80 HP cho quai vat sau tran dau', 'potion', 'heal_hp', 80, 120, '🧴', 'common'),
('Large Potion', 'Thuoc Hoi Phuc Lon', 'Hoi phuc toan bo HP cho quai vat', 'potion', 'heal_hp', 9999, 300, '💊', 'rare'),
('Revive', 'Thuoc Hoi Sinh', 'Hoi sinh quai vat da ngat voi 50% HP', 'potion', 'revive', 50, 400, '💉', 'rare'),

-- Stat Boosters (permanent +5 to stat)
('ATK Crystal', 'Da Tan Cong', 'Tang vinh vien +5 Tan Cong cho quai vat', 'booster', 'boost_atk', 5, 500, '🔴', 'rare'),
('DEF Crystal', 'Da Phong Thu', 'Tang vinh vien +5 Phong Thu cho quai vat', 'booster', 'boost_def', 5, 500, '🔵', 'rare'),
('SPD Crystal', 'Da Toc Do', 'Tang vinh vien +5 Toc Do cho quai vat', 'booster', 'boost_spd', 5, 500, '🟡', 'rare'),
('HP Crystal', 'Da Sinh Luc', 'Tang vinh vien +10 HP cho quai vat', 'booster', 'boost_hp', 10, 500, '🟢', 'rare'),
('Rainbow Crystal', 'Da Cau Vong', 'Tang vinh vien +3 tat ca chi so', 'booster', 'boost_all', 3, 1200, '🌈', 'epic'),

-- Pokeballs
('Pokeball Pack x5', 'Goi 5 Pokeball', 'Them 5 Pokeball vao tui do', 'ball', 'pokeball', 5, 100, '🔴', 'common'),
('Pokeball Pack x20', 'Goi 20 Pokeball', 'Them 20 Pokeball vao tui do', 'ball', 'pokeball', 20, 350, '🔴', 'common'),
('Great Ball Pack x10', 'Goi 10 Great Ball', 'Tang 20% ti le bat (10 lan)', 'ball', 'greatball', 10, 600, '🔵', 'rare'),

-- Special
('Rare Candy', 'Keo Quy Hiem', 'Tang 1 level cho quai vat bat ky', 'special', 'level_up', 1, 800, '🍬', 'rare'),
('Incense', 'Huong Thu Hut', 'Thu hut nhieu quai vat hon khi Tim Kiem (x2)', 'special', 'incense', 2, 300, '🪔', 'common'),
('Lucky Egg', 'Trung May Man', 'Nhan x2 XP trong 30 phut', 'special', 'lucky_egg', 2, 500, '🥚', 'rare'),
('Name Tag', 'The Doi Ten', 'Doi ten cho quai vat cua ban', 'special', 'rename', 1, 200, '🏷️', 'common');
