-- ==========================================
-- QUÁI VẬT VIỆT NAM (Vietnamese Monsters)
-- ==========================================

INSERT INTO monster_types (name, name_vn, description, type, rarity, base_hp, base_attack, base_defense, base_speed, catch_rate, region) VALUES

-- Miền Bắc (North)
('Golden Buffalo', 'Trâu Vàng', 'Trâu vàng huyền thoại từ truyền thuyết Hồ Tây, sức mạnh phi thường', 'earth', 'legendary', 200, 120, 150, 40, 0.05, 'north'),
('Sword Turtle', 'Rùa Thần', 'Rùa thần Hồ Gươm, canh giữ thanh kiếm thiêng', 'water', 'legendary', 250, 80, 200, 20, 0.03, 'north'),
('Rice Sparrow', 'Chim Sẻ Lúa', 'Chim sẻ nhỏ thường gặp trên các cánh đồng lúa miền Bắc', 'wind', 'common', 60, 40, 30, 80, 0.8, 'north'),
('Bamboo Snake', 'Rắn Tre', 'Rắn xanh ẩn mình trong bụi tre làng quê', 'earth', 'common', 70, 60, 40, 70, 0.7, 'north'),
('Mountain Fox', 'Cáo Núi', 'Cáo tinh khôn sống trên vùng núi Tây Bắc', 'spirit', 'uncommon', 90, 75, 50, 90, 0.4, 'north'),
('Lotus Frog', 'Ếch Sen', 'Ếch sống trong đầm sen, có khả năng chữa lành', 'water', 'common', 80, 35, 60, 45, 0.75, 'north'),
('Thunder Dragon', 'Rồng Sấm', 'Rồng nhỏ bay trên mây, phun sấm sét', 'fire', 'rare', 150, 130, 80, 100, 0.1, 'north'),
('Jade Cat', 'Mèo Ngọc', 'Mèo thần bảo vệ đền chùa miền Bắc', 'spirit', 'uncommon', 85, 65, 70, 85, 0.35, 'north'),

-- Miền Trung (Central)
('Cloud Phoenix', 'Phượng Mây', 'Phượng hoàng bay trên đỉnh Hải Vân, cánh rực lửa', 'fire', 'legendary', 180, 150, 90, 130, 0.03, 'central'),
('Sand Crab', 'Cua Cát', 'Cua nhỏ chạy nhanh trên bãi biển miền Trung', 'water', 'common', 50, 45, 70, 60, 0.85, 'central'),
('Lantern Ghost', 'Ma Đèn Lồng', 'Hồn ma hiền lành từ phố cổ Hội An, phát sáng trong đêm', 'spirit', 'uncommon', 75, 80, 40, 75, 0.4, 'central'),
('Storm Fish', 'Cá Bão', 'Cá khổng lồ xuất hiện khi có bão biển miền Trung', 'water', 'rare', 140, 110, 100, 70, 0.15, 'central'),
('Coral Seahorse', 'Cá Ngựa San Hô', 'Cá ngựa rực rỡ từ rạn san hô Cù Lao Chàm', 'water', 'uncommon', 70, 55, 65, 80, 0.45, 'central'),
('Imperial Lion', 'Lân Hoàng Cung', 'Kỳ lân đá sống dậy từ Đại Nội Huế', 'earth', 'rare', 160, 100, 140, 50, 0.1, 'central'),

-- Miền Nam (South)
('River Dragon', 'Rồng Sông', 'Rồng nước sống dưới sông Mekong, hiền lành nhưng mạnh mẽ', 'water', 'rare', 170, 100, 120, 60, 0.1, 'south'),
('Coconut Monkey', 'Khỉ Dừa', 'Khỉ tinh nghịch sống trên những vườn dừa Bến Tre', 'earth', 'common', 65, 55, 40, 95, 0.75, 'south'),
('Firefly Spirit', 'Hồn Đom Đóm', 'Linh hồn đom đóm phát sáng trên kênh rạch miền Tây', 'spirit', 'uncommon', 55, 70, 30, 100, 0.5, 'south'),
('Mangrove Croc', 'Cá Sấu Đước', 'Cá sấu cổ đại ẩn mình trong rừng đước Cà Mau', 'water', 'rare', 180, 140, 130, 30, 0.12, 'south'),
('Market Cat', 'Mèo Chợ', 'Mèo mập ú thường gặp ở các chợ Sài Gòn', 'earth', 'common', 70, 30, 50, 55, 0.9, 'south'),
('Phoenix Flower', 'Hoa Phượng', 'Tinh linh hoa phượng đỏ rực, xuất hiện vào mùa hè', 'fire', 'uncommon', 80, 90, 45, 70, 0.35, 'south'),
('Carp King', 'Cá Chép Vua', 'Cá chép vượt vũ môn hóa rồng, biểu tượng thành công', 'water', 'legendary', 220, 110, 110, 80, 0.04, 'south'),

-- Quái vật cả nước (Nationwide)
('Ancestor Spirit', 'Hồn Tổ Tiên', 'Linh hồn tổ tiên phù hộ, xuất hiện gần đền chùa', 'spirit', 'rare', 130, 60, 130, 60, 0.15, NULL),
('Star Firefly', 'Đom Đóm Sao', 'Đom đóm phát sáng như sao trời, bay khắp nơi', 'spirit', 'common', 40, 30, 25, 110, 0.9, NULL);

-- ==========================================
-- ĐỊA ĐIỂM NỔI TIẾNG (Landmarks)
-- ==========================================

INSERT INTO landmarks (name, description, type, location, region) VALUES

-- Hà Nội
('Hồ Hoàn Kiếm', 'Hồ Gươm - nơi Rùa Thần trả kiếm cho vua Lê Lợi', 'gym', ST_GeogFromText('POINT(105.8524 21.0285)'), 'north'),
('Văn Miếu Quốc Tử Giám', 'Trường đại học đầu tiên của Việt Nam', 'pokestop', ST_GeogFromText('POINT(105.8355 21.0275)'), 'north'),
('Lăng Chủ Tịch Hồ Chí Minh', 'Lăng Bác - nơi an nghỉ của Chủ tịch Hồ Chí Minh', 'gym', ST_GeogFromText('POINT(105.8342 21.0369)'), 'north'),
('Hoàng Thành Thăng Long', 'Di sản thế giới UNESCO, trung tâm quyền lực cổ đại', 'gym', ST_GeogFromText('POINT(105.8400 21.0341)'), 'north'),
('Chùa Một Cột', 'Ngôi chùa có kiến trúc độc đáo một cột', 'pokestop', ST_GeogFromText('POINT(105.8336 21.0359)'), 'north'),
('Nhà Thờ Lớn Hà Nội', 'Nhà thờ kiến trúc Gothic giữa lòng Hà Nội', 'pokestop', ST_GeogFromText('POINT(105.8491 21.0288)'), 'north'),

-- Huế
('Đại Nội Huế', 'Hoàng cung triều Nguyễn - Di sản thế giới UNESCO', 'gym', ST_GeogFromText('POINT(107.5770 16.4698)'), 'central'),
('Chùa Thiên Mụ', 'Ngôi chùa cổ nhất Huế bên dòng sông Hương', 'pokestop', ST_GeogFromText('POINT(107.5440 16.4539)'), 'central'),

-- Đà Nẵng & Hội An
('Cầu Rồng Đà Nẵng', 'Cầu hình rồng phun lửa và nước', 'gym', ST_GeogFromText('POINT(108.2278 16.0611)'), 'central'),
('Phố Cổ Hội An', 'Phố cổ đẹp nhất Việt Nam - Di sản thế giới UNESCO', 'gym', ST_GeogFromText('POINT(108.3280 15.8801)'), 'central'),
('Chùa Cầu Hội An', 'Cầu Nhật Bản 400 năm tuổi', 'pokestop', ST_GeogFromText('POINT(108.3270 15.8794)'), 'central'),

-- TP. Hồ Chí Minh
('Chợ Bến Thành', 'Biểu tượng của Sài Gòn, chợ lớn nhất thành phố', 'gym', ST_GeogFromText('POINT(106.6980 10.7725)'), 'south'),
('Nhà Thờ Đức Bà', 'Nhà thờ kiến trúc Roman nổi tiếng Sài Gòn', 'gym', ST_GeogFromText('POINT(106.6990 10.7798)'), 'south'),
('Dinh Độc Lập', 'Dinh Thống Nhất - biểu tượng lịch sử', 'gym', ST_GeogFromText('POINT(106.6953 10.7769)'), 'south'),
('Bưu Điện Trung Tâm', 'Bưu điện kiến trúc Pháp đẹp nhất Việt Nam', 'pokestop', ST_GeogFromText('POINT(106.6998 10.7797)'), 'south'),
('Chùa Vĩnh Nghiêm', 'Ngôi chùa lớn và đẹp tại Sài Gòn', 'pokestop', ST_GeogFromText('POINT(106.6920 10.7950)'), 'south'),

-- Các tỉnh khác
('Vịnh Hạ Long', 'Di sản thiên nhiên thế giới UNESCO', 'gym', ST_GeogFromText('POINT(107.0448 20.9101)'), 'north'),
('Đền Hùng', 'Nơi thờ các Vua Hùng - Quốc Tổ Việt Nam', 'gym', ST_GeogFromText('POINT(105.2340 21.0820)'), 'north'),
('Thánh Địa Mỹ Sơn', 'Di tích Chăm Pa - Di sản thế giới UNESCO', 'gym', ST_GeogFromText('POINT(108.1131 15.7638)'), 'central'),
('Chùa Bái Đính', 'Quần thể chùa lớn nhất Đông Nam Á', 'gym', ST_GeogFromText('POINT(105.8670 20.2720)'), 'north');
