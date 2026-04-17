-- ==========================================
-- EVOLUTION SYSTEM
-- ==========================================

-- Evolution chain: which monster evolves into what, at what level
ALTER TABLE monster_types ADD COLUMN IF NOT EXISTS evolves_from INTEGER REFERENCES monster_types(id);
ALTER TABLE monster_types ADD COLUMN IF NOT EXISTS evolve_level INTEGER; -- level required to evolve
ALTER TABLE monster_types ADD COLUMN IF NOT EXISTS evolution_stage INTEGER NOT NULL DEFAULT 1; -- 1=base, 2=stage2, 3=final

-- ==========================================
-- MOVES SYSTEM
-- ==========================================

CREATE TABLE IF NOT EXISTS moves (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    name_vn VARCHAR(100) NOT NULL,
    type VARCHAR(50) NOT NULL, -- fire, water, earth, wind, spirit, normal
    category VARCHAR(20) NOT NULL DEFAULT 'attack', -- attack, defense, heal
    power INTEGER NOT NULL DEFAULT 40,
    accuracy INTEGER NOT NULL DEFAULT 100, -- 0-100 percent
    pp INTEGER NOT NULL DEFAULT 20, -- max uses per battle
    description TEXT,
    effect VARCHAR(30) -- burn, freeze, paralyze, heal_self, boost_atk, boost_def, NULL
);

-- Which moves a monster type can learn, at which level
CREATE TABLE IF NOT EXISTS monster_moves (
    id SERIAL PRIMARY KEY,
    monster_type_id INTEGER REFERENCES monster_types(id),
    move_id INTEGER REFERENCES moves(id),
    learn_level INTEGER NOT NULL DEFAULT 1
);

-- Player monster's active moves (max 4)
CREATE TABLE IF NOT EXISTS player_monster_moves (
    id SERIAL PRIMARY KEY,
    player_monster_id INTEGER REFERENCES player_monsters(id) ON DELETE CASCADE,
    move_id INTEGER REFERENCES moves(id),
    slot INTEGER NOT NULL CHECK (slot BETWEEN 1 AND 4),
    current_pp INTEGER NOT NULL,
    UNIQUE(player_monster_id, slot)
);

-- ==========================================
-- SEED MOVES (chieu thuc)
-- ==========================================

INSERT INTO moves (name, name_vn, type, category, power, accuracy, pp, description, effect) VALUES
-- Normal moves (all types can learn)
('Tackle', 'Lao Vao', 'normal', 'attack', 35, 100, 30, 'Lao vao doi thu voi toan bo suc manh', NULL),
('Scratch', 'Cao Vuot', 'normal', 'attack', 40, 100, 25, 'Cao vuot doi thu bang mong sac nhon', NULL),
('Quick Strike', 'Don Nhanh', 'normal', 'attack', 30, 100, 30, 'Tan cong nhanh nhu chop, luon danh truoc', NULL),
('Protect', 'Phong Thu', 'normal', 'defense', 0, 100, 15, 'Tang phong thu trong 1 luot', 'boost_def'),
('Rest', 'Nghi Ngoi', 'normal', 'heal', 0, 100, 10, 'Hoi phuc 30% HP', 'heal_self'),

-- Fire moves
('Flame Burst', 'Cau Lua', 'fire', 'attack', 55, 95, 20, 'Phun cau lua nong chay vao doi thu', 'burn'),
('Inferno', 'Hoa Nguc', 'fire', 'attack', 80, 85, 10, 'Tao ra bien lua thieu dot moi thu', 'burn'),
('Fire Fang', 'Rang Lua', 'fire', 'attack', 50, 100, 20, 'Can doi thu bang rang ruc lua', NULL),
('Solar Beam', 'Tia Mat Troi', 'fire', 'attack', 90, 90, 5, 'Ban tia nang mat troi cuc manh', NULL),
('Ember Dance', 'Vu Dieu Lua', 'fire', 'attack', 45, 100, 25, 'Mua lua quanh doi thu', NULL),

-- Water moves
('Water Jet', 'Tia Nuoc', 'water', 'attack', 50, 100, 20, 'Ban tia nuoc ap suat cao', NULL),
('Tidal Wave', 'Song Trieu', 'water', 'attack', 75, 90, 15, 'Tao song lon nhan chim doi thu', NULL),
('Bubble Beam', 'Sung Bot', 'water', 'attack', 45, 100, 25, 'Ban chuoi bot nuoc lien tuc', NULL),
('Whirlpool', 'Xoay Nuoc', 'water', 'attack', 60, 95, 15, 'Tao vong xoay nuoc giam toc doi thu', 'paralyze'),
('Healing Rain', 'Mua Chua Lanh', 'water', 'heal', 0, 100, 10, 'Goi mua hoi phuc 25% HP', 'heal_self'),

-- Earth moves
('Rock Throw', 'Nem Da', 'earth', 'attack', 50, 95, 20, 'Nem tang da lon vao doi thu', NULL),
('Earthquake', 'Dong Dat', 'earth', 'attack', 85, 90, 10, 'Gay ra tran dong dat manh', NULL),
('Mud Shot', 'Ban Bun', 'earth', 'attack', 40, 100, 25, 'Ban bun lam cham doi thu', 'paralyze'),
('Iron Wall', 'Tuong Sat', 'earth', 'defense', 0, 100, 15, 'Tang manh phong thu', 'boost_def'),
('Sand Tomb', 'Mo Cat', 'earth', 'attack', 55, 90, 15, 'Chon vui doi thu trong cat', NULL),

-- Wind moves
('Air Slash', 'Luoi Gio', 'wind', 'attack', 55, 95, 20, 'Chem doi thu bang luoi gio sac ben', NULL),
('Hurricane', 'Bao To', 'wind', 'attack', 80, 85, 10, 'Tao con bao manh cuon phang moi thu', NULL),
('Feather Dance', 'Vu Long', 'wind', 'defense', 0, 100, 15, 'Giam tan cong cua doi thu', 'boost_def'),
('Swift Wing', 'Canh Nhanh', 'wind', 'attack', 40, 100, 25, 'Bay nhanh tan cong, khong truot', NULL),
('Gust', 'Luong Gio', 'wind', 'attack', 35, 100, 30, 'Tao luong gio manh thoi bay doi thu', NULL),

-- Spirit moves
('Shadow Ball', 'Cau Bong Toi', 'spirit', 'attack', 60, 95, 20, 'Phong cau nang luong bong toi', NULL),
('Soul Drain', 'Hut Linh Hon', 'spirit', 'attack', 50, 100, 15, 'Hut sinh luc doi thu, hoi phuc ban than', 'heal_self'),
('Hex Curse', 'Loi Nguyen', 'spirit', 'attack', 70, 90, 10, 'Dat loi nguyen len doi thu', 'paralyze'),
('Spirit Shield', 'Khien Linh', 'spirit', 'defense', 0, 100, 15, 'Tao khien linh hon bao ve', 'boost_def'),
('Nightmare', 'Ac Mong', 'spirit', 'attack', 85, 85, 8, 'Keo doi thu vao ac mong kinh hoang', 'paralyze');

-- ==========================================
-- EVOLUTION CHAINS
-- ==========================================

-- Mien Bac
-- Chim Se Lua (Lv.15) → Chuon Chuon Lua (already exists as separate, let's create evolutions properly)
-- We'll add new evolved forms

-- First, add evolved forms as new monster types
INSERT INTO monster_types (name, name_vn, description, type, rarity, base_hp, base_attack, base_defense, base_speed, catch_rate, region, lore, skill_name, skill_name_vn, evolves_from, evolve_level, evolution_stage) VALUES

-- Chim Se Lua → Chim Ung Lua (Lv.16)
('Fire Hawk', 'Chim Ung Lua', 'Chim se lua tien hoa thanh chim ung hung manh, canh phat lua', 'wind', 'uncommon', 110, 85, 55, 120, 0, 'north',
 'Khi Chim Se Lua truong thanh qua nhieu tran chien, doi canh nho be tro nen rong lon va ruc lua. Chim Ung Lua bay cao tren bau troi dong bang Bac Bo, la ke san moi dang so nhat vung troi.',
 'Flame Dive', 'Bong Nhao Lua', 3, 16, 2),

-- Ran Tre → Mang Xa Tre (Lv.18)
('Bamboo Cobra', 'Mang Xa Tre', 'Ran Tre tien hoa thanh ran ho mang hung du, doc chet nguoi', 'earth', 'uncommon', 120, 110, 65, 95, 0, 'north',
 'Ran Tre sau bao nam an minh trong bui tre, hap thu tinh hoa cua dat, tien hoa thanh Mang Xa Tre. No co the phun doc xa 3 met va cuon chet con moi bang suc manh kinh hoang.',
 'Venom Strike', 'Don Doc', 4, 18, 2),

-- Ech Sen → Than Sen (Lv.20)
('Lotus Guardian', 'Than Sen', 'Ech Sen tien hoa thanh thu ho ve dam sen, co suc manh chua lanh phi thuong', 'water', 'rare', 150, 60, 120, 55, 0, 'north',
 'Ech Sen sau khi hap thu tinh hoa nghin nam cua hoa sen, tien hoa thanh Than Sen - vi than bao ve nhung dam sen Bac Bo. No co kha nang chua lanh moi vet thuong va thanh loc nguon nuoc.',
 'Lotus Blessing', 'Phuc Lanh Sen', 6, 20, 2),

-- Meo Ngoc → Meo Than (Lv.22)
('Divine Cat', 'Meo Than', 'Meo Ngoc tien hoa thanh Meo Than quyen nang, bao ve den chua', 'spirit', 'rare', 140, 100, 120, 105, 0, 'north',
 'Meo Ngoc sau bao nam tu luyen trong den chua co, hap thu linh khi thien dia, tien hoa thanh Meo Than. Doi mat no co the nhin thau moi thu va suc manh tam linh cua no la vo song.',
 'Divine Judgement', 'Phan Xet Than', 8, 22, 2),

-- Mien Trung
-- Cua Cat → Cua Giap Sat (Lv.16)
('Iron Crab', 'Cua Giap Sat', 'Cua Cat tien hoa thanh cua khong lo voi giap sat cung nhu thep', 'water', 'uncommon', 95, 80, 140, 40, 0, 'central',
 'Cua Cat sau nhieu nam chong choi bao bien mien Trung, lop vo tro nen cung nhu sat. Cua Giap Sat co the nghien nat da bang cang va chiu duoc song bao cap 10.',
 'Steel Crush', 'Nghien Sat', 10, 16, 2),

-- Ma Den Long → Quai Dang Long (Lv.20)
('Lantern Wraith', 'Quai Dang Long', 'Ma Den Long tien hoa thanh linh hon manh me, dieu khien hang tram den long', 'spirit', 'rare', 130, 130, 65, 100, 0, 'central',
 'Ma Den Long hap thu nang luong cua hang tram nam den long Hoi An, tien hoa thanh Quai Dang Long. No co the dieu khien anh sang va bong toi, bien ca pho co thanh mien dat ma quai.',
 'Phantom Lanterns', 'Nghin Den Ma', 11, 20, 2),

-- Mien Nam
-- Khi Dua → Vuon Duong Vuong (Lv.18)
('Coconut King', 'Vuon Duong Vuong', 'Khi Dua tien hoa thanh vuon vuong hung manh, thong tri vuon dua', 'earth', 'uncommon', 120, 100, 70, 115, 0, 'south',
 'Khi Dua sau khi chien dau va trai nghiem nhieu, tro thanh thu linh cua ca dan khi. Vuon Duong Vuong thong tri nhung vuon dua bat ngan o Ben Tre, no thong minh va suc manh gap boi.',
 'Jungle Fury', 'Con Thinh No Rung', 16, 18, 2),

-- Meo Cho → Meo Phu Quy (Lv.16)
('Fortune Cat', 'Meo Phu Quy', 'Meo Cho tien hoa thanh Meo Phu Quy vay tay mang lai tai loc', 'earth', 'uncommon', 120, 55, 90, 70, 0, 'south',
 'Meo Cho duoc cac tieu thuong yeu quy va cung chieu, hap thu tai khi cua cho, tien hoa thanh Meo Phu Quy - bieu tuong may man va thinh vuong cua nguoi Sai Gon.',
 'Golden Fortune', 'Tai Loc Vang', 19, 16, 2),

-- Ca nuoc
-- Dom Dom Sao → Tinh Linh Sao (Lv.14)
('Star Spirit', 'Tinh Linh Sao', 'Dom Dom Sao tien hoa thanh tinh linh phat sang ruc ro nhu sao bang', 'spirit', 'uncommon', 75, 65, 50, 140, 0, NULL,
 'Dom Dom Sao nho be nhung khi tich du anh sang cua hang nghin dem, chung tien hoa thanh Tinh Linh Sao. Than hinh chung phat sang nhu sao bang, bay nhanh nhu anh sang.',
 'Shooting Star', 'Sao Bang', 23, 14, 2),

-- Chuot Banh Mi → Chuot Dau Bep (Lv.15)
('Chef Mouse', 'Chuot Dau Bep', 'Chuot Banh Mi tien hoa thanh dau bep tai ba, nau mon an tang suc manh', 'earth', 'uncommon', 90, 60, 65, 120, 0, NULL,
 'Chuot Banh Mi sau khi nem thu du loai mon an Viet Nam, tro thanh dau bep tai ba. Chuot Dau Bep co the nau nhung mon an tang suc manh va chua lanh cho dong doi.',
 'Power Feast', 'Bua Tiec Suc Manh', 40, 15, 2),

-- Rong Pho → Rong Am Thuc (Lv.22)
('Cuisine Dragon', 'Rong Am Thuc', 'Rong Pho tien hoa thanh rong am thuc, hoi tho nong bong nhu nuoc dung ninh 100 nam', 'fire', 'rare', 140, 120, 85, 110, 0, NULL,
 'Rong Pho sau khi hap thu tinh hoa am thuc Viet Nam tu Bac vao Nam, tien hoa thanh Rong Am Thuc hung manh. Hoi tho cua no mang huong vi cua pho, bun, hu tieu - nong bong va dam da.',
 'Ultimate Broth', 'Nuoc Dung Tuyet Dinh', 41, 22, 2);

-- Set evolves_from for existing base monsters
UPDATE monster_types SET evolution_stage = 1 WHERE evolves_from IS NULL AND evolution_stage = 1;

-- ==========================================
-- ASSIGN MOVES TO MONSTERS
-- ==========================================

-- Helper: assign moves to all monsters based on type
-- Every monster gets: Tackle(1) at Lv.1, type-specific moves at various levels

-- Base moves for all (Tackle + Scratch at Lv.1)
INSERT INTO monster_moves (monster_type_id, move_id, learn_level)
SELECT mt.id, 1, 1 FROM monster_types mt; -- Tackle for all

-- Type-specific move assignments
-- Fire types
INSERT INTO monster_moves (monster_type_id, move_id, learn_level)
SELECT mt.id, m.id, CASE
  WHEN m.power <= 45 THEN 5
  WHEN m.power <= 60 THEN 10
  WHEN m.power <= 80 THEN 18
  ELSE 25
END
FROM monster_types mt, moves m
WHERE mt.type = 'fire' AND m.type = 'fire';

-- Water types
INSERT INTO monster_moves (monster_type_id, move_id, learn_level)
SELECT mt.id, m.id, CASE
  WHEN m.power <= 45 OR m.category = 'heal' THEN 5
  WHEN m.power <= 60 THEN 10
  WHEN m.power <= 75 THEN 18
  ELSE 25
END
FROM monster_types mt, moves m
WHERE mt.type = 'water' AND m.type = 'water';

-- Earth types
INSERT INTO monster_moves (monster_type_id, move_id, learn_level)
SELECT mt.id, m.id, CASE
  WHEN m.power <= 40 OR m.category != 'attack' THEN 5
  WHEN m.power <= 55 THEN 10
  WHEN m.power <= 70 THEN 18
  ELSE 25
END
FROM monster_types mt, moves m
WHERE mt.type = 'earth' AND m.type = 'earth';

-- Wind types
INSERT INTO monster_moves (monster_type_id, move_id, learn_level)
SELECT mt.id, m.id, CASE
  WHEN m.power <= 35 OR m.category != 'attack' THEN 5
  WHEN m.power <= 55 THEN 10
  WHEN m.power <= 70 THEN 18
  ELSE 25
END
FROM monster_types mt, moves m
WHERE mt.type = 'wind' AND m.type = 'wind';

-- Spirit types
INSERT INTO monster_moves (monster_type_id, move_id, learn_level)
SELECT mt.id, m.id, CASE
  WHEN m.power <= 50 OR m.category != 'attack' THEN 5
  WHEN m.power <= 60 THEN 10
  WHEN m.power <= 70 THEN 18
  ELSE 25
END
FROM monster_types mt, moves m
WHERE mt.type = 'spirit' AND m.type = 'spirit';

-- Everyone also learns Protect at Lv.8 and Rest at Lv.12
INSERT INTO monster_moves (monster_type_id, move_id, learn_level)
SELECT mt.id, 4, 8 FROM monster_types mt; -- Protect
INSERT INTO monster_moves (monster_type_id, move_id, learn_level)
SELECT mt.id, 5, 12 FROM monster_types mt; -- Rest

-- Auto-assign moves to existing player_monsters
-- Give them their top 4 moves they qualify for by level
INSERT INTO player_monster_moves (player_monster_id, move_id, slot, current_pp)
SELECT DISTINCT ON (pm.id, slot) pm.id, ranked.move_id, ranked.slot, m.pp
FROM (
  SELECT pm2.id as pm_id, mm.move_id,
    ROW_NUMBER() OVER (PARTITION BY pm2.id ORDER BY mm.learn_level DESC) as slot
  FROM player_monsters pm2
  JOIN monster_moves mm ON mm.monster_type_id = pm2.monster_type_id
  JOIN moves m2 ON m2.id = mm.move_id
  WHERE mm.learn_level <= pm2.level
) ranked
JOIN player_monsters pm ON pm.id = ranked.pm_id
JOIN moves m ON m.id = ranked.move_id
WHERE ranked.slot <= 4
ON CONFLICT (player_monster_id, slot) DO NOTHING;
