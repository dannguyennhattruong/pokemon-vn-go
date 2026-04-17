-- ==========================================
-- QUAI VAT VIET NAM - WAVE 2 (20 con moi)
-- ==========================================

INSERT INTO monster_types (name, name_vn, description, type, rarity, base_hp, base_attack, base_defense, base_speed, catch_rate, region, lore, skill_name, skill_name_vn) VALUES

-- Mien Bac
('Moon Bear', 'Gau Trang', 'Gau ngua bi an song trong rung sau Tay Bac', 'earth', 'rare', 190, 130, 120, 35, 0.12, 'north',
 'Gau Trang song trong nhung khu rung nguyen sinh cua day Hoang Lien Son. Nguoi Hmong goi chung la "Tus Dais" - linh hon cua nui. Truyen thuyet ke rang Gau Trang la hien than cua than Nui, bao ve rung khoi nhung ke pha hoai. Vang trang tren nguc gau tuong trung cho mat trang soi sang dem toi.',
 'Mountain Slam', 'Dap Nui'),

('Paddy Dragonfly', 'Chuon Chuon Lua', 'Chuon chuon khong lo bay tren canh dong lua vang', 'wind', 'common', 45, 55, 25, 120, 0.85, 'north',
 'Chuon chuon lua la loai con trung gan gui nhat voi tre em nong thon Viet Nam. "Chuon chuon bay thap thi mua, bay cao thi nang, bay vua thi ram" - cau dong dao nay da giup bao nhieu the he nong dan du bao thoi tiet. Chuon chuon lua mang linh khi cua gio dong bang, nhe nhang nhung nhanh nhen.',
 'Wind Slash', 'Luoi Gio'),

('Bronze Drum Beetle', 'Bo Trong Dong', 'Bo cang cung mang hoa van trong dong Dong Son', 'earth', 'uncommon', 100, 55, 120, 30, 0.4, 'north',
 'Bo Trong Dong mang tren lung hoa van cua trong dong Dong Son - bieu tuong cua nen van minh Dong Son ruc ro cach day 2.000-3.000 nam. Trong dong la bao vat quoc gia, duoc tim thay o nhieu tinh phia Bac. Lop giap cua Bo Trong Dong cung nhu dong, khong vu khi nao co the xuyen thung.',
 'Bronze Guard', 'Giap Dong'),

('Water Buffalo Spirit', 'Hon Trau Nuoc', 'Linh hon trau nuoc tren cac canh dong Bac Bo', 'water', 'common', 95, 45, 80, 25, 0.7, 'north',
 'Trau nuoc la "dau co nghiep" cua nong dan Viet Nam tu nghin xua. Hinh anh con trau di truoc cai cay theo sau la bieu tuong cua nen van minh lua nuoc. Hon Trau Nuoc la linh hon cua nhung con trau trung thanh da di qua, van quanh quẩn tren canh dong bao ve mua mang.',
 'Mud Shield', 'Khien Bun'),

('Red River Eel', 'Luon Song Hong', 'Luon khong lo song duoi day song Hong', 'water', 'uncommon', 85, 90, 50, 85, 0.35, 'north',
 'Song Hong - dong song Me cua Ha Noi, mang phu sa mau mo tu Trung Quoc do ve dong bang Bac Bo hang nghin nam. Luon Song Hong song duoi nhung lop phu sa do, it ai biet den su ton tai cua chung. Khi mua lu ve, Luon Song Hong noi len mat nuoc, than hinh uon luon nhu chinh dong song.',
 'Red Current', 'Dong Chay Do'),

-- Mien Trung
('Champa Dancer', 'Vu Nu Cham', 'Linh hon vu nu Cham Pa tu thanh dia My Son', 'spirit', 'rare', 110, 120, 60, 110, 0.12, 'central',
 'Vu Nu Cham la linh hon cua nhung vu cong Apsara tu vuong quoc Cham Pa co dai. Cham Pa (the ky 2-17) la mot nen van minh ruc ro voi nghe thuat dieu khac va mua doc dao. Vu Nu Cham xuat hien quanh nhung ngoi thap co o My Son, Nha Trang, Phan Rang, mua nhung dieu mua da that truyen tu hang tram nam.',
 'Sacred Dance', 'Vu Dieu Thieng'),

('Typhoon Bird', 'Chim Bao', 'Chim bao bao xuat hien truoc moi con bao', 'wind', 'uncommon', 75, 85, 45, 130, 0.4, 'central',
 'Mien Trung Viet Nam chiu khoang 5-7 con bao moi nam. Ngu dan tin rang truoc moi con bao, mot loai chim la bay nguoc gio xuat hien. Chim Bao mang theo loi canh bao cua thien nhien, giup ngu dan kip tro ve bo. Than hinh nho be nhung Chim Bao co the bay trong gio bao cap 12.',
 'Storm Wing', 'Canh Bao'),

('Pearl Oyster', 'So Ngoc Trai', 'So khong lo chua ngoc trai bien Dong', 'water', 'uncommon', 65, 40, 140, 15, 0.45, 'central',
 'Ngoc trai tu nhien duoc khai thac o vung bien Phu Quoc, Khanh Hoa, Quang Ninh tu hang tram nam. So Ngoc Trai la nhung con so co da song hang tram nam duoi day bien, ben trong chua nhung vien ngoc trai vo gia. Lop vo cung nhu thep, nhung ben trong la ve dep tinh khiet nhat.',
 'Pearl Shield', 'Khien Ngoc'),

('Incense Serpent', 'Ran Tram Huong', 'Ran than bi song trong rung tram huong Khanh Hoa', 'spirit', 'rare', 130, 105, 75, 95, 0.1, 'central',
 'Tram huong (Agarwood) la mot trong nhung nguyen lieu quy gia nhat the gioi, duoc menh danh la "vang den cua rung". Khanh Hoa la thu phu tram huong Viet Nam. Ran Tram Huong song trong nhung rung gio co cay tram, hap thu huong tham nghin nam, co the phun ra huong khoi me hoac doi thu.',
 'Mystic Mist', 'Suong Huyen Bi'),

('Dragon Boat Warrior', 'Chien Binh Thuyen Rong', 'Linh hon chien binh thoi tran Bach Dang', 'fire', 'legendary', 230, 160, 100, 90, 0.03, 'central',
 'Chien Binh Thuyen Rong la linh hon bat diet cua nhung nguoi linh da chien dau tren song Bach Dang. Lich su Viet Nam co 3 tran Bach Dang lung danh: Ngo Quyen (938), Le Hoan (981), Tran Hung Dao (1288), deu dung coc nhon cam duoi song de danh chim tau giac. Chien Binh mang ngon lua cua long yeu nuoc nghin nam.',
 'Bach Dang Blaze', 'Lua Bach Dang'),

-- Mien Nam
('Mekong Catfish', 'Ca Tra Mekong', 'Ca tra khong lo song duoi day song Mekong', 'water', 'common', 90, 50, 70, 40, 0.75, 'south',
 'Ca tra la loai ca dac trung cua dong bang song Cuu Long, cung la mat hang xuat khau chu luc cua Viet Nam. Song Mekong - dong song dai thu 12 the gioi, cung cap nguon ca phong phu. Ca Tra Mekong la nhung con ca tra hoang da khong lo, co the nang tren 100kg, song hang chuc nam duoi day song.',
 'River Slam', 'Dap Song'),

('Ao Dai Fairy', 'Tien Nu Ao Dai', 'Tien nu mac ao dai truyen thong Viet Nam', 'spirit', 'rare', 120, 95, 80, 100, 0.1, 'south',
 'Ao dai la quoc phuc cua Viet Nam, bieu tuong cua ve dep diu dang va duyen dang nguoi phu nu Viet. Ao dai hien dai duoc cach tan tu ao tu than truyen thong. Tien Nu Ao Dai la hien than cua sac dep va van hoa Viet Nam, xuat hien vao nhung dip le hoi, Tet Nguyen Dan, mang den may man va hanh phuc.',
 'Silk Grace', 'An Sung Lua'),

('Rubber Tree Ent', 'Than Cay Cao Su', 'Than cay cao su co thu song trong don dien Binh Phuoc', 'earth', 'uncommon', 140, 65, 130, 20, 0.35, 'south',
 'Cay cao su duoc nguoi Phap mang vao Viet Nam tu cuoi the ky 19, trong o cac don dien Dong Nam Bo. Binh Phuoc, Binh Duong, Tay Ninh la nhung vung trong cao su lon nhat. Than Cay Cao Su la nhung cay co thu hang tram tuoi da song day, re an sau vao dat, than cay uon minh nhu co su song.',
 'Root Bind', 'Troi Re'),

('Saigon Street Dog', 'Cho Pho Sai Gon', 'Cho hoang thong minh lang thang pho Sai Gon', 'earth', 'common', 75, 65, 45, 80, 0.8, 'south',
 'Sai Gon la thanh pho cua su song dong va nang luong bat tan. Nhung chu cho hoang tren duong pho Sai Gon la mot phan khong the thieu cua buc tranh thanh pho. Chung thong minh, nhanh nhen, biet tranh xe may, biet gio nao cho mo de kiem an. Cho Pho la bieu tuong cua tinh than tu do va thich nghi.',
 'Street Rush', 'Lao Pho'),

('Floating Market Spirit', 'Hồn Chợ Nổi', 'Linh hon cua nhung khu cho noi mien Tay', 'spirit', 'uncommon', 70, 60, 55, 90, 0.45, 'south',
 'Cho noi la net van hoa doc dao cua mien Tay Nam Bo. Cho noi Cai Rang (Can Tho), Phung Hiep, Nga Bay la nhung khu cho tren song noi tieng, noi nguoi dan mua ban tren ghe xuong tu sang som. Hồn Cho Noi la tinh than cua nhung nguoi dan song nuoc, vui ve, hao phong va luon san sang giup do.',
 'Market Wave', 'Song Cho'),

-- Ca nuoc
('Bamboo Flute Spirit', 'Hồn Sao Truc', 'Linh hon cua tieng sao truc Viet Nam', 'wind', 'rare', 100, 110, 50, 115, 0.15, NULL,
 'Sao truc la nhac cu truyen thong doc dao cua Viet Nam, duoc lam tu cay truc. Tieng sao truc mang am huong cua dong que, cua nui rung, cua tinh yeu va noi nho. Hồn Sao Truc bay theo tieng sao, xuat hien vao nhung dem trang sang, mang den su binh yen va niem vui cho nhung ai lang nghe.',
 'Melody Blast', 'Giai Dieu'),

('Banh Mi Hamster', 'Chuot Banh Mi', 'Chuot ma vuon phu hoa sen thich an banh mi', 'earth', 'common', 55, 35, 40, 100, 0.9, NULL,
 'Banh mi Viet Nam da tro thanh mon an duong pho noi tieng toan cau, ket hop giua banh mi Phap va nguyen lieu Viet. Chuot Banh Mi la nhung chu chuot de thuong song quanh cac tiem banh mi, duoc cac chu tiem cung chieu. Chung nho con nhung cuc ky nhanh nhen va luon vui ve.',
 'Bread Bomb', 'Bom Banh Mi'),

('Pho Dragon', 'Rong Pho', 'Rong nho bay tren nhung to pho nong hoi', 'fire', 'uncommon', 80, 75, 55, 90, 0.4, NULL,
 'Pho la mon an quoc hon quoc tuy cua Viet Nam, noi tieng khap the gioi. Tu pho Bac truyen thong den pho Sai Gon cach tan, moi bat pho la mot tac pham nghe thuat am thuc. Rong Pho sinh ra tu hoi nuoc nong cua nhung noi nuoc dung ninh xuong hang gio, mang huong vi dam da cua am thuc Viet.',
 'Broth Breath', 'Hoi Tho Nuoc Dung'),

('Coffee Owl', 'Cu Ca Phe', 'Cu meo tinh nghich song trong vuon ca phe Tay Nguyen', 'wind', 'uncommon', 70, 80, 45, 105, 0.4, 'central',
 'Tay Nguyen la vung trong ca phe lon nhat Viet Nam - quoc gia xuat khau ca phe Robusta so 1 the gioi. Dak Lak, Lam Dong, Gia Lai la nhung thu phu ca phe. Cu Ca Phe song trong nhung vuon ca phe bat ngan, uong suong tu hoa ca phe moi sang. Mat no luon mo to, tinh tao nhu nguoi uong ca phe Viet.',
 'Caffeine Rush', 'Suc Manh Ca Phe'),

('Ao Lac Warrior', 'Chien Binh Au Lac', 'Linh hon chien binh tu thoi vua An Duong Vuong', 'fire', 'legendary', 240, 145, 135, 70, 0.03, NULL,
 'Au Lac la ten goi cua nuoc Viet Nam co dai duoi thoi An Duong Vuong (257-179 TCN). Vua An Duong Vuong xay thanh Co Loa - toa thanh co doc dao nhat Dong Nam A voi 3 vong thanh xoan oc. Truyen thuyet ke rang vua co no than Kim Quy ban cho de bao ve dat nuoc. Chien Binh Au Lac mang tinh than bat khuat cua dan toc Viet tu buoi dau dung nuoc.',
 'Golden Crossbow', 'No Than Kim Quy');
