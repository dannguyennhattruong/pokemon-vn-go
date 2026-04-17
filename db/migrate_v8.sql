-- ==========================================
-- GACHA / SPIN WHEEL
-- ==========================================

ALTER TABLE players ADD COLUMN IF NOT EXISTS last_free_spin TIMESTAMP;
ALTER TABLE players ADD COLUMN IF NOT EXISTS last_free_box TIMESTAMP;
ALTER TABLE players ADD COLUMN IF NOT EXISTS quiz_streak INTEGER NOT NULL DEFAULT 0;
ALTER TABLE players ADD COLUMN IF NOT EXISTS quiz_best_streak INTEGER NOT NULL DEFAULT 0;

-- Collection tracking
CREATE TABLE IF NOT EXISTS player_pokedex (
    id SERIAL PRIMARY KEY,
    player_id INTEGER REFERENCES players(id) ON DELETE CASCADE,
    monster_type_id INTEGER REFERENCES monster_types(id),
    first_caught_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    times_caught INTEGER NOT NULL DEFAULT 1,
    UNIQUE(player_id, monster_type_id)
);

-- Populate from existing catches
INSERT INTO player_pokedex (player_id, monster_type_id, first_caught_at, times_caught)
SELECT player_id, monster_type_id, MIN(caught_at), COUNT(*)
FROM player_monsters
GROUP BY player_id, monster_type_id
ON CONFLICT DO NOTHING;

-- Quiz questions
CREATE TABLE IF NOT EXISTS quiz_questions (
    id SERIAL PRIMARY KEY,
    question TEXT NOT NULL,
    answer_a TEXT NOT NULL,
    answer_b TEXT NOT NULL,
    answer_c TEXT NOT NULL,
    answer_d TEXT NOT NULL,
    correct VARCHAR(1) NOT NULL, -- a, b, c, d
    category VARCHAR(30) DEFAULT 'history', -- history, geography, culture, pokemon
    difficulty VARCHAR(20) DEFAULT 'easy'
);

INSERT INTO quiz_questions (question, answer_a, answer_b, answer_c, answer_d, correct, category, difficulty) VALUES
('Ai la nguoi sang lap nuoc Viet Nam Dan Chu Cong Hoa?', 'Ho Chi Minh', 'Vo Nguyen Giap', 'Phan Boi Chau', 'Ngo Dinh Diem', 'a', 'history', 'easy'),
('Ho Hoan Kiem gan lien voi truyen thuyet nao?', 'Thanh Giong', 'Le Loi tra kiem', 'Son Tinh Thuy Tinh', 'Lac Long Quan', 'b', 'history', 'easy'),
('Thu do Ha Noi duoc thanh lap nam nao?', '1010', '1945', '1802', '938', 'a', 'history', 'medium'),
('Dong song nao dai nhat Viet Nam?', 'Song Hong', 'Song Mekong', 'Song Da', 'Song Dong Nai', 'b', 'geography', 'easy'),
('Vinh Ha Long nam o tinh nao?', 'Hai Phong', 'Quang Ninh', 'Thanh Hoa', 'Nam Dinh', 'b', 'geography', 'easy'),
('Trieu dai phong kien cuoi cung cua Viet Nam la gi?', 'Trieu Le', 'Trieu Tran', 'Trieu Nguyen', 'Trieu Ly', 'c', 'history', 'medium'),
('Pho la mon an co nguon goc tu dau?', 'Hue', 'Ha Noi', 'Sai Gon', 'Nam Dinh', 'd', 'culture', 'medium'),
('Ao dai la quoc phuc cua nuoc nao?', 'Thai Lan', 'Viet Nam', 'Lao', 'Campuchia', 'b', 'culture', 'easy'),
('Tran Bach Dang nam 938 do ai chi huy?', 'Tran Hung Dao', 'Ngo Quyen', 'Le Loi', 'Ly Thuong Kiet', 'b', 'history', 'medium'),
('Thanh pho nao duoc goi la "Thanh pho Hoa Phuong Do"?', 'Da Nang', 'Hai Phong', 'Hue', 'Can Tho', 'b', 'geography', 'medium'),
('Den Hung nam o tinh nao?', 'Vinh Phuc', 'Phu Tho', 'Ha Noi', 'Bac Ninh', 'b', 'geography', 'easy'),
('Chua Mot Cot duoc xay dung thoi vua nao?', 'Ly Thai To', 'Ly Thai Tong', 'Ly Thanh Tong', 'Tran Nhan Tong', 'b', 'history', 'hard'),
('Viet Nam xuat khau loai ca phe nao nhieu nhat?', 'Arabica', 'Robusta', 'Liberica', 'Excelsa', 'b', 'culture', 'medium'),
('Cho noi Cai Rang nam o tinh/thanh pho nao?', 'An Giang', 'Can Tho', 'Dong Thap', 'Kien Giang', 'b', 'geography', 'easy'),
('Ngay Quoc Khanh Viet Nam la ngay nao?', '30/4', '2/9', '1/5', '19/5', 'b', 'history', 'easy'),
('Quai vat nao trong game la huyen thoai Ho Guom?', 'Trau Vang', 'Rua Than', 'Rong Sam', 'Ca Chep Vua', 'b', 'pokemon', 'easy'),
('He nao manh hon he Hoa trong game?', 'Dat', 'Gio', 'Nuoc', 'Linh', 'c', 'pokemon', 'easy'),
('Chien Binh Au Lac lay cam hung tu vi vua nao?', 'Le Loi', 'Ly Thai To', 'An Duong Vuong', 'Quang Trung', 'c', 'history', 'medium'),
('Rung duoc Ca Mau la loai rung gi?', 'Rung nhiet doi', 'Rung ngap man', 'Rung tre', 'Rung thong', 'b', 'geography', 'medium'),
('Thanh dia My Son la di tich cua van minh nao?', 'Dai Viet', 'Cham Pa', 'Phu Nam', 'Khmer', 'b', 'history', 'medium');
