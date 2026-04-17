-- ==========================================
-- GYM LEADER + BADGE SYSTEM
-- ==========================================

CREATE TABLE IF NOT EXISTS gym_leaders (
    id SERIAL PRIMARY KEY,
    landmark_id INTEGER REFERENCES landmarks(id),
    name VARCHAR(100) NOT NULL,
    name_vn VARCHAR(100) NOT NULL,
    title VARCHAR(100),
    title_vn VARCHAR(100),
    description TEXT,
    type_specialty VARCHAR(50), -- fire, water, etc
    level INTEGER NOT NULL DEFAULT 10,
    badge_name VARCHAR(100),
    badge_name_vn VARCHAR(100),
    badge_icon VARCHAR(10) DEFAULT '🏅',
    reward_gold INTEGER DEFAULT 500,
    reward_xp INTEGER DEFAULT 300
);

CREATE TABLE IF NOT EXISTS gym_leader_monsters (
    id SERIAL PRIMARY KEY,
    gym_leader_id INTEGER REFERENCES gym_leaders(id),
    monster_type_id INTEGER REFERENCES monster_types(id),
    level INTEGER NOT NULL DEFAULT 10,
    slot INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS player_badges (
    id SERIAL PRIMARY KEY,
    player_id INTEGER REFERENCES players(id) ON DELETE CASCADE,
    gym_leader_id INTEGER REFERENCES gym_leaders(id),
    earned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(player_id, gym_leader_id)
);

-- ==========================================
-- SHINY SYSTEM
-- ==========================================

ALTER TABLE wild_spawns ADD COLUMN IF NOT EXISTS is_shiny BOOLEAN DEFAULT FALSE;
ALTER TABLE player_monsters ADD COLUMN IF NOT EXISTS is_shiny BOOLEAN DEFAULT FALSE;

-- ==========================================
-- QUEST SYSTEM
-- ==========================================

CREATE TABLE IF NOT EXISTS quests (
    id SERIAL PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    name_vn VARCHAR(200) NOT NULL,
    description TEXT,
    type VARCHAR(20) NOT NULL, -- daily, weekly, story
    category VARCHAR(30) NOT NULL, -- catch, battle, pokestop, evolve, gym
    target_value INTEGER NOT NULL DEFAULT 1,
    reward_gold INTEGER DEFAULT 0,
    reward_xp INTEGER DEFAULT 0,
    reward_pokeballs INTEGER DEFAULT 0,
    reward_item_id INTEGER REFERENCES item_types(id),
    reward_item_qty INTEGER DEFAULT 0,
    icon VARCHAR(10) DEFAULT '📋',
    difficulty VARCHAR(20) DEFAULT 'easy' -- easy, medium, hard
);

CREATE TABLE IF NOT EXISTS player_quests (
    id SERIAL PRIMARY KEY,
    player_id INTEGER REFERENCES players(id) ON DELETE CASCADE,
    quest_id INTEGER REFERENCES quests(id),
    progress INTEGER NOT NULL DEFAULT 0,
    completed BOOLEAN DEFAULT FALSE,
    claimed BOOLEAN DEFAULT FALSE,
    assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP
);

-- ==========================================
-- SEED GYM LEADERS
-- ==========================================

INSERT INTO gym_leaders (landmark_id, name, name_vn, title, title_vn, description, type_specialty, level, badge_name, badge_name_vn, badge_icon, reward_gold, reward_xp) VALUES

-- Ha Noi - Ho Guom
(1, 'Master Kien', 'Su Phu Kien', 'Guardian of the Lake', 'Nguoi Giu Ho',
 'Su Phu Kien da tu luyen ben Ho Guom suot 40 nam. Ong la bac thay ve he Nuoc, hieu ro moi dong chay cua Ho Guom than thanh. Chi nhung ai vuot qua thu thach cua ong moi xung dang mang Huy Chuong Ho Guom.',
 'water', 15, 'Lake Badge', 'Huy Chuong Ho Guom', '🌊', 500, 300),

-- Ha Noi - Hoang Thanh
(4, 'General Hung', 'Tuong Quan Hung', 'Dragon of Thang Long', 'Rong Thang Long',
 'Tuong Quan Hung la hau due cua dong ho vo tuong thoi Ly-Tran. Ong chuyen ve he Lua, mang ngon lua bat diet cua nghin nam Thang Long. Vuot qua ong la chung minh ban co tinh than chien binh.',
 'fire', 20, 'Dragon Badge', 'Huy Chuong Rong', '🐲', 600, 400),

-- Hue - Dai Noi
(7, 'Princess Huong', 'Cong Chua Huong', 'Spirit of the Palace', 'Linh Hon Hoang Cung',
 'Cong Chua Huong la linh hon cua mot cong chua trieu Nguyen. Ba chuyen ve he Linh, su dung suc manh tam linh cua Dai Noi Hue. Am nhac cua ba co the dieu khien linh hon va tao ra ao anh.',
 'spirit', 22, 'Imperial Badge', 'Huy Chuong Hoang Cung', '👑', 700, 450),

-- Da Nang - Cau Rong
(9, 'Captain Dung', 'Dai Uy Dung', 'Rider of the Dragon Bridge', 'Ky Si Cau Rong',
 'Dai Uy Dung la mot cuu phi cong tro thanh huan luyen vien quai vat tai Da Nang. Ong chuyen ve he Gio, huan luyen quai vat bay nhanh nhu may. Phong cach chien dau cua ong nhanh va quyet doan.',
 'wind', 18, 'Wind Badge', 'Huy Chuong Gio', '💨', 550, 350),

-- Hoi An - Pho Co
(10, 'Madam Lan', 'Ba Lan', 'Lantern Keeper', 'Nguoi Giu Den',
 'Ba Lan la chu mot tiem den long co 5 doi o pho co Hoi An. Ba chuyen ve he Linh, su dung ma thuat den long co dai. Moi chiec den long cua ba chua mot linh hon voi suc manh rieng.',
 'spirit', 20, 'Lantern Badge', 'Huy Chuong Den Long', '🏮', 600, 400),

-- HCM - Cho Ben Thanh
(12, 'Uncle Ba', 'Chu Ba', 'King of the Market', 'Vua Cho',
 'Chu Ba la thuong nhan huyen thoai cua Cho Ben Thanh, buon ban tu nam 16 tuoi. Ong chuyen ve he Dat, su dung quai vat manh me nhung binh di. Vuot qua ong doi hoi su kien nhan va chien thuat.',
 'earth', 20, 'Market Badge', 'Huy Chuong Cho', '🏪', 600, 400),

-- HCM - Dinh Doc Lap
(14, 'Commander Minh', 'Tu Lenh Minh', 'Hero of Reunification', 'Anh Hung Thong Nhat',
 'Tu Lenh Minh la vi tuong huyen thoai, dai dien cho tinh than thong nhat dat nuoc. Ong chuyen ve he Lua, su dung nhung quai vat manh nhat mien Nam. Day la thu thach kho nhat truoc Elite Four.',
 'fire', 25, 'Unity Badge', 'Huy Chuong Thong Nhat', '⭐', 800, 500),

-- Vinh Ha Long
(17, 'Elder Hai', 'Lao Hai', 'Master of the Bay', 'Chu Nhan Vinh',
 'Lao Hai la ngu dan gia song tren Vinh Ha Long suot 70 nam. Ong biet moi goc ngach cua 2.000 hon dao va la bac thay ve he Nuoc. Quai vat cua ong la nhung sinh vat co dai cua bien.',
 'water', 25, 'Bay Badge', 'Huy Chuong Vinh', '🏔️', 800, 500);

-- Assign monsters to gym leaders
-- Ho Guom - Water team
INSERT INTO gym_leader_monsters (gym_leader_id, monster_type_id, level, slot) VALUES
(1, 2, 14, 1),  -- Rua Than Lv.14
(1, 6, 13, 2),  -- Ech Sen Lv.13
(1, 13, 15, 3); -- Ca Ngua San Ho Lv.15

-- Hoang Thanh - Fire team
INSERT INTO gym_leader_monsters (gym_leader_id, monster_type_id, level, slot) VALUES
(2, 7, 18, 1),  -- Rong Sam Lv.18
(2, 20, 19, 2), -- Hoa Phuong Lv.19
(2, 9, 20, 3);  -- Phuong May Lv.20

-- Dai Noi Hue - Spirit team
INSERT INTO gym_leader_monsters (gym_leader_id, monster_type_id, level, slot) VALUES
(3, 11, 20, 1), -- Ma Den Long Lv.20
(3, 22, 21, 2), -- Hon To Tien Lv.21
(3, 17, 22, 3); -- Hon Dom Dom Lv.22

-- Cau Rong - Wind team
INSERT INTO gym_leader_monsters (gym_leader_id, monster_type_id, level, slot) VALUES
(4, 3, 16, 1),  -- Chim Se Lua Lv.16
(4, 5, 17, 2),  -- Cao Nui Lv.17
(4, 9, 18, 3);  -- Phuong May Lv.18

-- Hoi An - Spirit team
INSERT INTO gym_leader_monsters (gym_leader_id, monster_type_id, level, slot) VALUES
(5, 11, 18, 1), -- Ma Den Long Lv.18
(5, 8, 19, 2),  -- Meo Ngoc Lv.19
(5, 22, 20, 3); -- Hon To Tien Lv.20

-- Cho Ben Thanh - Earth team
INSERT INTO gym_leader_monsters (gym_leader_id, monster_type_id, level, slot) VALUES
(6, 19, 18, 1), -- Meo Cho Lv.18
(6, 16, 19, 2), -- Khi Dua Lv.19
(6, 1, 20, 3);  -- Trau Vang Lv.20

-- Dinh Doc Lap - Fire team
INSERT INTO gym_leader_monsters (gym_leader_id, monster_type_id, level, slot) VALUES
(7, 7, 23, 1),  -- Rong Sam Lv.23
(7, 9, 24, 2),  -- Phuong May Lv.24
(7, 1, 25, 3);  -- Trau Vang Lv.25

-- Vinh Ha Long - Water team
INSERT INTO gym_leader_monsters (gym_leader_id, monster_type_id, level, slot) VALUES
(8, 12, 23, 1), -- Ca Bao Lv.23
(8, 18, 24, 2), -- Ca Sau Duoc Lv.24
(8, 2, 25, 3);  -- Rua Than Lv.25

-- ==========================================
-- SEED QUESTS
-- ==========================================

INSERT INTO quests (name, name_vn, description, type, category, target_value, reward_gold, reward_xp, reward_pokeballs, icon, difficulty) VALUES
-- Daily quests
('Catch 3 Monsters', 'Bat 3 quai vat', 'Bat 3 quai vat bat ky', 'daily', 'catch', 3, 100, 50, 5, '🎯', 'easy'),
('Catch 5 Monsters', 'Bat 5 quai vat', 'Bat 5 quai vat bat ky', 'daily', 'catch', 5, 200, 100, 10, '🎯', 'medium'),
('Win 2 Battles', 'Thang 2 tran', 'Thang 2 tran dau bat ky', 'daily', 'battle', 2, 150, 80, 0, '⚔️', 'easy'),
('Win 5 Battles', 'Thang 5 tran', 'Thang 5 tran dau bat ky', 'daily', 'battle', 5, 300, 150, 0, '⚔️', 'medium'),
('Visit 3 Pokestops', 'Ghe 3 Pokestop', 'Ghe tham 3 Pokestop', 'daily', 'pokestop', 3, 100, 50, 5, '🔵', 'easy'),
('Catch a Rare', 'Bat quai vat quy hiem', 'Bat 1 quai vat rare hoac legendary', 'daily', 'catch_rare', 1, 300, 200, 0, '🌟', 'hard'),

-- Weekly quests
('Catch 20 Monsters', 'Bat 20 quai vat', 'Bat 20 quai vat trong tuan', 'weekly', 'catch', 20, 500, 300, 20, '🏆', 'medium'),
('Win 15 Battles', 'Thang 15 tran', 'Thang 15 tran dau trong tuan', 'weekly', 'battle', 15, 800, 500, 0, '🏆', 'hard'),
('Beat a Gym Leader', 'Ha 1 Gym Leader', 'Danh bai 1 Gym Leader bat ky', 'weekly', 'gym', 1, 500, 300, 10, '🏟️', 'medium'),
('Evolve a Monster', 'Tien hoa 1 quai vat', 'Tien hoa 1 quai vat bat ky', 'weekly', 'evolve', 1, 400, 200, 0, '🔄', 'medium'),
('Catch 3 Shinies', 'Bat 3 Shiny', 'Bat 3 quai vat Shiny', 'weekly', 'catch_shiny', 3, 1000, 500, 0, '✨', 'hard');
