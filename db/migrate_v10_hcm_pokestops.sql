-- ==========================================
-- TP HCM - CUA HANG TIEN LOI, RAP PHIM, ATM, QUAN AN
-- ==========================================

INSERT INTO landmarks (name, description, type, location, region, lore) VALUES

-- CIRCLE K
('Circle K Nguyen Hue', 'Cua hang tien loi 24/7 pho di bo Nguyen Hue', 'pokestop', ST_GeogFromText('POINT(106.7018 10.7738)'), 'south', NULL),
('Circle K Le Thanh Ton', 'Circle K goc Le Thanh Ton - Hai Ba Trung Q1', 'pokestop', ST_GeogFromText('POINT(106.7000 10.7760)'), 'south', NULL),
('Circle K Bui Vien', 'Circle K pho Tay Bui Vien', 'pokestop', ST_GeogFromText('POINT(106.6935 10.7680)'), 'south', NULL),
('Circle K Nguyen Trai Q5', 'Circle K dai lo Nguyen Trai Quan 5', 'pokestop', ST_GeogFromText('POINT(106.6760 10.7560)'), 'south', NULL),
('Circle K Hai Ba Trung', 'Circle K pho Hai Ba Trung Q1', 'pokestop', ST_GeogFromText('POINT(106.6960 10.7830)'), 'south', NULL),
('Circle K Cach Mang Thang 8', 'Circle K CMT8 gan cho Hoa Q10', 'pokestop', ST_GeogFromText('POINT(106.6710 10.7720)'), 'south', NULL),
('Circle K Pham Ngu Lao', 'Circle K khu pho Tay Pham Ngu Lao', 'pokestop', ST_GeogFromText('POINT(106.6930 10.7695)'), 'south', NULL),
('Circle K Vo Van Tan', 'Circle K Vo Van Tan Q3', 'pokestop', ST_GeogFromText('POINT(106.6890 10.7780)'), 'south', NULL),

-- FAMILY MART
('FamilyMart Le Loi', 'FamilyMart dai lo Le Loi Q1', 'pokestop', ST_GeogFromText('POINT(106.6975 10.7735)'), 'south', NULL),
('FamilyMart Nguyen Dinh Chieu', 'FamilyMart Nguyen Dinh Chieu Q3', 'pokestop', ST_GeogFromText('POINT(106.6880 10.7800)'), 'south', NULL),
('FamilyMart Nam Ky Khoi Nghia', 'FamilyMart NKKN Q3', 'pokestop', ST_GeogFromText('POINT(106.6920 10.7850)'), 'south', NULL),
('FamilyMart Tran Hung Dao', 'FamilyMart Tran Hung Dao Q1', 'pokestop', ST_GeogFromText('POINT(106.6900 10.7625)'), 'south', NULL),
('FamilyMart Le Van Sy', 'FamilyMart Le Van Sy Q3', 'pokestop', ST_GeogFromText('POINT(106.6710 10.7920)'), 'south', NULL),

-- GS25
('GS25 Dong Khoi', 'Cua hang tien loi Han Quoc pho Dong Khoi', 'pokestop', ST_GeogFromText('POINT(106.7030 10.7775)'), 'south', NULL),
('GS25 Ly Tu Trong', 'GS25 Ly Tu Trong Q1', 'pokestop', ST_GeogFromText('POINT(106.7005 10.7745)'), 'south', NULL),
('GS25 Nguyen Thi Minh Khai', 'GS25 NTMK Q1', 'pokestop', ST_GeogFromText('POINT(106.6945 10.7820)'), 'south', NULL),
('GS25 Phan Xich Long', 'GS25 Phan Xich Long Phu Nhuan', 'pokestop', ST_GeogFromText('POINT(106.6805 10.7985)'), 'south', NULL),
('GS25 Nguyen Van Cu', 'GS25 Nguyen Van Cu Q5', 'pokestop', ST_GeogFromText('POINT(106.6820 10.7580)'), 'south', NULL),

-- RAP PHIM
('CGV Vincom Dong Khoi', 'Rap phim CGV tai Vincom Center Dong Khoi', 'pokestop', ST_GeogFromText('POINT(106.7025 10.7772)'), 'south', 'CGV la chuoi rap phim lon nhat Viet Nam tu Han Quoc, voi he thong am thanh va man hinh hien dai nhat.'),
('CGV Crescent Mall Q7', 'Rap phim CGV tai Crescent Mall Phu My Hung', 'pokestop', ST_GeogFromText('POINT(106.7185 10.7295)'), 'south', NULL),
('Lotte Cinema Cong Hoa', 'Rap phim Lotte Cinema Cong Hoa Tan Binh', 'pokestop', ST_GeogFromText('POINT(106.6545 10.7960)'), 'south', NULL),
('Galaxy Cinema Nguyen Du', 'Rap phim Galaxy Cinema Q1', 'pokestop', ST_GeogFromText('POINT(106.6955 10.7760)'), 'south', NULL),
('BHD Star Bitexco', 'Rap phim BHD Star tai Bitexco Tower', 'pokestop', ST_GeogFromText('POINT(106.7040 10.7720)'), 'south', NULL),
('CGV Aeon Tan Phu', 'Rap phim CGV tai Aeon Mall Tan Phu', 'pokestop', ST_GeogFromText('POINT(106.6275 10.7910)'), 'south', NULL),

-- ATM / NGAN HANG
('Vietcombank Q1', 'Ngan hang Vietcombank tru so Q1', 'pokestop', ST_GeogFromText('POINT(106.7050 10.7730)'), 'south', NULL),
('BIDV Ben Thanh', 'BIDV chi nhanh Ben Thanh', 'pokestop', ST_GeogFromText('POINT(106.6985 10.7710)'), 'south', NULL),
('Techcombank Pasteur', 'Techcombank Pasteur Q3', 'pokestop', ST_GeogFromText('POINT(106.6960 10.7810)'), 'south', NULL),
('Sacombank tru so', 'Sacombank tru so chinh', 'pokestop', ST_GeogFromText('POINT(106.6910 10.7760)'), 'south', NULL),
('ACB Cach Mang Thang 8', 'ACB chi nhanh CMT8', 'pokestop', ST_GeogFromText('POINT(106.6690 10.7750)'), 'south', NULL),

-- QUAN AN LON / NHA HANG
('Pho Hoa Pasteur', 'Quan pho noi tieng nhat Sai Gon tu 1968', 'pokestop', ST_GeogFromText('POINT(106.6940 10.7795)'), 'south', 'Pho Hoa Pasteur mo tu 1968, la quan pho lau doi va noi tieng nhat Sai Gon. Nhieu nguoi noi tieng da ghe tham noi day.'),
('Banh Mi Huynh Hoa', 'Quan banh mi noi tieng nhat Sai Gon', 'pokestop', ST_GeogFromText('POINT(106.6925 10.7700)'), 'south', 'Banh mi Huynh Hoa o Le Thi Rieng la huyen thoai banh mi Sai Gon. Moi ngay ban hang nghin o voi hang doi dai.'),
('Bun Bo Hue 3A3', 'Bun bo Hue noi tieng Q1', 'pokestop', ST_GeogFromText('POINT(106.6965 10.7720)'), 'south', NULL),
('Com Tam Suon Bi', 'Com tam noi tieng Q1 Sai Gon', 'pokestop', ST_GeogFromText('POINT(106.6895 10.7650)'), 'south', NULL),
('Highlands Coffee Nguyen Hue', 'Quan ca phe noi tieng tren pho di bo', 'pokestop', ST_GeogFromText('POINT(106.7012 10.7745)'), 'south', NULL),
('The Coffee House Dong Khoi', 'Chuoi ca phe Viet Nam tren pho Dong Khoi', 'pokestop', ST_GeogFromText('POINT(106.7035 10.7780)'), 'south', NULL),
('Nha hang Ngon', 'Nha hang tap hop am thuc Viet noi tieng', 'pokestop', ST_GeogFromText('POINT(106.6935 10.7800)'), 'south', 'Quan An Ngon la nha hang tap hop cac mon an duong pho Viet Nam trong khong gian biet thu Phap co. Diem den yeu thich cua khach du lich.'),
('Lotteria Nguyen Hue', 'Chuoi fast food Han Quoc tren pho di bo', 'pokestop', ST_GeogFromText('POINT(106.7020 10.7750)'), 'south', NULL),
('KFC Le Loi', 'KFC Le Loi Q1', 'pokestop', ST_GeogFromText('POINT(106.6970 10.7730)'), 'south', NULL),

-- SIEU THI
('Co.op Mart Nguyen Dinh Chieu', 'Sieu thi Co.op Mart Q3', 'pokestop', ST_GeogFromText('POINT(106.6870 10.7810)'), 'south', NULL),
('Bach Hoa Xanh Pham Van Dong', 'Chuoi sieu thi Bach Hoa Xanh', 'pokestop', ST_GeogFromText('POINT(106.6680 10.8310)'), 'south', NULL),

-- BENH VIEN (cac diem noi bat)
('Benh vien Cho Ray', 'Benh vien lon nhat mien Nam', 'pokestop', ST_GeogFromText('POINT(106.6550 10.7570)'), 'south', 'Benh vien Cho Ray la benh vien da khoa tuyen cuoi lon nhat mien Nam voi hon 1.800 giuong benh.'),

-- TRUONG HOC
('Dai hoc Bach Khoa HCM', 'Truong dai hoc ky thuat hang dau phia Nam', 'pokestop', ST_GeogFromText('POINT(106.6585 10.7725)'), 'south', 'DH Bach Khoa TP.HCM la truong dai hoc ky thuat hang dau Viet Nam, thanh lap nam 1957.'),
('Dai hoc Kinh Te HCM', 'Truong dai hoc kinh te lon nhat phia Nam', 'pokestop', ST_GeogFromText('POINT(106.6930 10.7640)'), 'south', NULL),

-- CONG VIEN
('Cong vien 23/9', 'Cong vien trung tam Q1', 'pokestop', ST_GeogFromText('POINT(106.6925 10.7690)'), 'south', NULL),
('Cong vien Tao Dan', 'Cong vien lon giua trung tam thanh pho', 'pokestop', ST_GeogFromText('POINT(106.6935 10.7755)'), 'south', 'Cong vien Tao Dan rong 10 hecta, la la phoi xanh lon nhat trung tam Sai Gon, co lich su tu thoi Phap thuoc.');
