-- ==========================================
-- THEM DIA DIEM THUC TE: TTTM, CUA HANG, TOA NHA
-- ==========================================

INSERT INTO landmarks (name, description, type, location, region, lore, year_built) VALUES

-- HA NOI - TTTM & Toa nha
('Vincom Center Ba Trieu', 'Trung tam thuong mai lon giua trung tam Ha Noi', 'gym', ST_GeogFromText('POINT(105.8490 21.0115)'), 'north', 'Vincom Ba Trieu la mot trong nhung TTTM dau tien cua Vingroup, toa lac tai pho Ba Trieu sam uat. Day la bieu tuong cua su phat trien kinh te Ha Noi hien dai.', '2004'),
('Lotte Center Ha Noi', 'Toa thap cao nhat Ha Noi voi 65 tang', 'gym', ST_GeogFromText('POINT(105.8133 21.0266)'), 'north', 'Lotte Center Hanoi cao 267m, la toa nha cao nhat Ha Noi. Tang thuong co dai quan sat 360 do ngam toan canh thu do.', '2014'),
('Aeon Mall Long Bien', 'Trung tam mua sam Nhat Ban dau tien tai Ha Noi', 'pokestop', ST_GeogFromText('POINT(105.8877 21.0398)'), 'north', 'Aeon Mall Long Bien la TTTM theo phong cach Nhat Ban dau tien tai Ha Noi, thu hut hang trieu luot khach moi nam.', '2015'),
('Royal City', 'Khu do thi ngam lon nhat Dong Nam A', 'gym', ST_GeogFromText('POINT(105.8171 21.0029)'), 'north', 'Royal City co TTTM ngam lon nhat Dong Nam A voi san bang, be boi, rap phim va hang tram cua hang.', '2013'),
('Pho di bo Ho Guom', 'Khong gian van hoa cuoi tuan quanh Ho Guom', 'pokestop', ST_GeogFromText('POINT(105.8530 21.0290)'), 'north', 'Pho di bo Ho Guom hoat dong tu 2016, moi cuoi tuan la san choi van hoa cua nguoi Ha Noi voi nhieu hoat dong nghe thuat duong pho.', '2016'),
('Keangnam Landmark', 'Toa thap 72 tang bieu tuong Ha Noi moi', 'gym', ST_GeogFromText('POINT(105.7837 21.0167)'), 'north', 'Keangnam Hanoi Landmark Tower cao 336m, tung la toa nha cao nhat Viet Nam. Bao gom van phong, khach san va can ho cao cap.', '2012'),
('Big C Thang Long', 'Sieu thi lon phia Tay Ha Noi', 'pokestop', ST_GeogFromText('POINT(105.7780 21.0072)'), 'north', NULL, NULL),

-- DA NANG
('Vincom Plaza Da Nang', 'TTTM lon nhat trung tam Da Nang', 'gym', ST_GeogFromText('POINT(108.2208 16.0600)'), 'central', 'Vincom Plaza Da Nang toa lac ngay trung tam thanh pho, la diem den mua sam va giai tri hang dau.', '2015'),
('Son Tra Night Market', 'Cho dem noi tieng Da Nang', 'pokestop', ST_GeogFromText('POINT(108.2270 16.0590)'), 'central', 'Cho dem Son Tra la thien duong am thuc duong pho Da Nang voi hang tram mon an dac san mien Trung.', NULL),
('Bana Hills', 'Khu du lich Bana Hills voi Cau Vang noi tieng', 'gym', ST_GeogFromText('POINT(107.9970 15.9977)'), 'central', 'Ba Na Hills la khu nghi duong tren nui cao 1.487m. Cau Vang (Golden Bridge) voi hai ban tay khong lo la bieu tuong du lich Viet Nam vuon tam the gioi.', '2009'),
('Lotte Mart Da Nang', 'Sieu thi Han Quoc tai Da Nang', 'pokestop', ST_GeogFromText('POINT(108.2195 16.0556)'), 'central', NULL, NULL),

-- HUE
('Cho Dong Ba', 'Khu cho co truyen thong lon nhat Hue', 'pokestop', ST_GeogFromText('POINT(107.5910 16.4740)'), 'central', 'Cho Dong Ba la khu cho lon nhat va lau doi nhat Hue, hoat dong tu cuoi the ky 19. Day la noi ban nhieu dac san Hue nhu bun bo, che, banh.', '1899'),

-- TP HO CHI MINH - TTTM & Toa nha
('Landmark 81', 'Toa nha cao nhat Viet Nam - 81 tang', 'gym', ST_GeogFromText('POINT(106.7218 10.7952)'), 'south', 'Landmark 81 cao 461.2m la toa nha cao nhat Viet Nam va Dong Nam A. Day la bieu tuong cua Sai Gon hien dai, nhin thay tu khap thanh pho.', '2018'),
('Bitexco Financial Tower', 'Toa thap tai chinh bieu tuong Sai Gon', 'gym', ST_GeogFromText('POINT(106.7045 10.7717)'), 'south', 'Bitexco Tower cao 262m voi thiet ke hinh bup sen doc dao. Saigon Skydeck o tang 49 la diem ngam canh noi tieng nhat thanh pho.', '2010'),
('Vincom Center Dong Khoi', 'TTTM sang trong nhat Sai Gon', 'pokestop', ST_GeogFromText('POINT(106.7020 10.7770)'), 'south', 'Vincom Dong Khoi toa lac tren con pho sang trong nhat Sai Gon, la thien duong mua sam cao cap.', '2010'),
('Aeon Mall Tan Phu', 'TTTM Nhat Ban lon nhat Sai Gon', 'pokestop', ST_GeogFromText('POINT(106.6280 10.7915)'), 'south', NULL, '2014'),
('Saigon Centre', 'Khu phuc hop thuong mai va van phong cao cap', 'pokestop', ST_GeogFromText('POINT(106.6990 10.7735)'), 'south', 'Saigon Centre la mot trong nhung TTTM lau doi nhat Sai Gon, toa lac tai goc Le Loi - Pasteur.', '1996'),
('Pho di bo Nguyen Hue', 'Dai lo di bo noi tieng nhat Sai Gon', 'pokestop', ST_GeogFromText('POINT(106.7015 10.7740)'), 'south', 'Pho di bo Nguyen Hue la quang truong lon nhat Sai Gon, noi dien ra nhieu su kien lon va la diem check-in noi tieng.', '2015'),
('Suoi Tien', 'Khu du lich van hoa Suoi Tien', 'gym', ST_GeogFromText('POINT(106.8260 10.8675)'), 'south', 'Suoi Tien la cong vien chu de lon nhat Viet Nam voi nhieu tro choi va cong trinh lay cam hung tu van hoa Viet.', '1995'),
('Dam Sen', 'Cong vien van hoa Dam Sen', 'gym', ST_GeogFromText('POINT(106.6340 10.7680)'), 'south', 'Dam Sen la cong vien giai tri lau doi nhat Sai Gon voi ho nuoc lon, vuon thu va nhieu tro choi.', '1976'),

-- CAN THO
('Ninh Kieu Wharf', 'Ben Ninh Kieu - bieu tuong Can Tho', 'gym', ST_GeogFromText('POINT(105.7840 10.0340)'), 'south', 'Ben Ninh Kieu la bieu tuong cua thanh pho Can Tho, noi ngam canh song Hau va xuat phat di cho noi Cai Rang.', NULL),

-- NHA TRANG
('Vinpearl Land Nha Trang', 'Thien duong giai tri tren dao Hon Tre', 'gym', ST_GeogFromText('POINT(109.2340 12.2210)'), 'central', 'Vinpearl Land Nha Trang la khu vui choi giai tri tren dao, ket noi voi dat lien bang cap treo vuot bien dai nhat the gioi (3.320m).', '2006'),
('Thap Ba Ponagar', 'Thap Cham co noi tieng Nha Trang', 'pokestop', ST_GeogFromText('POINT(109.1955 12.2655)'), 'central', 'Thap Ba Ponagar xay dung tu the ky 7-12, la cong trinh kien truc Cham Pa con nguyen ven nhat tai Nha Trang, tho Nu Than Po Nagar.', 'The ky 7'),

-- DA LAT
('Quang truong Lam Vien', 'Quang truong trung tam Da Lat', 'gym', ST_GeogFromText('POINT(108.4410 11.9465)'), 'central', 'Quang truong Lam Vien voi bieu tuong hoa Atiso va bong hoa khong lo la trung tam cua thanh pho nghin hoa Da Lat.', NULL),
('Cho Da Lat', 'Khu cho dem noi tieng Da Lat', 'pokestop', ST_GeogFromText('POINT(108.4385 11.9440)'), 'central', 'Cho Da Lat la thien duong am thuc dem voi banh trang nuong, sua dau nanh nong, khoai lang nuong va hang tram mon an khac.', NULL),

-- PHU QUOC
('Vinpearl Safari Phu Quoc', 'Vuon thu ban hoang da lon nhat VN', 'gym', ST_GeogFromText('POINT(103.8650 10.3370)'), 'south', 'Vinpearl Safari Phu Quoc la vuon thu ban hoang da lon nhat Viet Nam voi hon 3.000 ca the dong vat tu khap the gioi.', '2015'),

-- QUANG BINH
('Dong Phong Nha', 'Dong Phong Nha - Di san thien nhien the gioi', 'gym', ST_GeogFromText('POINT(106.2825 17.5920)'), 'central', 'Vuon quoc gia Phong Nha-Ke Bang la di san thien nhien the gioi UNESCO, noi co hang Son Doong - hang dong lon nhat the gioi.', NULL),

-- SA PA
('Dinh Fansipan', 'Noc nha Dong Duong - 3.143m', 'gym', ST_GeogFromText('POINT(103.7750 22.3033)'), 'north', 'Fansipan cao 3.143m la dinh nui cao nhat Dong Duong. Tu 2016 co cap treo len dinh, nhung nhieu nguoi van chon leo bo de chinh phuc.', NULL);

-- Them gym leaders cho cac dia diem moi
INSERT INTO gym_leaders (landmark_id, name, name_vn, title, title_vn, description, type_specialty, level, badge_name, badge_name_vn, badge_icon, reward_gold, reward_xp)
SELECT l.id, 'Guardian ' || l.id, 'Thu Ho ' || SUBSTRING(l.name FROM 1 FOR 15), 'Local Guardian', 'Thu Ho Dia Phuong',
  'Thu ho bao ve ' || l.name || '. Hay chien dau de chung minh ban la bac thay!',
  CASE (l.id % 5) WHEN 0 THEN 'fire' WHEN 1 THEN 'water' WHEN 2 THEN 'earth' WHEN 3 THEN 'wind' ELSE 'spirit' END,
  10 + (l.id % 15),
  l.name || ' Badge', 'HC ' || SUBSTRING(l.name FROM 1 FOR 12),
  CASE (l.id % 5) WHEN 0 THEN '🔥' WHEN 1 THEN '💧' WHEN 2 THEN '🌍' WHEN 3 THEN '💨' ELSE '👻' END,
  300 + (l.id % 5) * 100,
  200 + (l.id % 5) * 50
FROM landmarks l
WHERE l.type = 'gym' AND l.id NOT IN (SELECT landmark_id FROM gym_leaders WHERE landmark_id IS NOT NULL);

-- Assign random monsters to new gym leaders
INSERT INTO gym_leader_monsters (gym_leader_id, monster_type_id, level, slot)
SELECT gl.id, mt.id, gl.level + (s - 1) * 2, s
FROM gym_leaders gl
CROSS JOIN generate_series(1, 3) AS s
JOIN LATERAL (
  SELECT id FROM monster_types
  WHERE type = gl.type_specialty AND evolution_stage = 1
  ORDER BY random() LIMIT 1
) mt ON true
WHERE gl.id NOT IN (SELECT DISTINCT gym_leader_id FROM gym_leader_monsters);
