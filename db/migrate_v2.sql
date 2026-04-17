-- Add lore/history columns
ALTER TABLE monster_types ADD COLUMN IF NOT EXISTS lore TEXT;
ALTER TABLE monster_types ADD COLUMN IF NOT EXISTS skill_name VARCHAR(100);
ALTER TABLE monster_types ADD COLUMN IF NOT EXISTS skill_name_vn VARCHAR(100);
ALTER TABLE landmarks ADD COLUMN IF NOT EXISTS lore TEXT;
ALTER TABLE landmarks ADD COLUMN IF NOT EXISTS year_built VARCHAR(50);

-- Battle log table
CREATE TABLE IF NOT EXISTS battles (
    id SERIAL PRIMARY KEY,
    player_id INTEGER REFERENCES players(id) ON DELETE CASCADE,
    player_monster_id INTEGER REFERENCES player_monsters(id),
    opponent_monster_type_id INTEGER REFERENCES monster_types(id),
    won BOOLEAN NOT NULL,
    rounds INTEGER NOT NULL DEFAULT 0,
    xp_gained INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ==========================================
-- UPDATE MONSTER LORE & SKILLS
-- ==========================================

-- Mien Bac
UPDATE monster_types SET
  lore = 'Theo truyen thuyet, Trau Vang la con vat linh thieng cua Lac Long Quan. Khi su thay Khong Lo duc chuong dong o nui Soc Son, tieng chuong vang vong khap noi. Trau Vang nghe thay, tu bien Dong lao vao dat lien, chay den Ho Tay roi lan xuong nuoc. Tu do, Ho Tay con duoc goi la ho ''Kim Nguu'' (Trau Vang). Nguoi Viet tin rang Trau Vang van con ngu duoi day ho, bao ve kinh thanh nghin nam.',
  skill_name = 'Golden Stampede', skill_name_vn = 'Chan Dat Vang'
WHERE name = 'Golden Buffalo';

UPDATE monster_types SET
  lore = 'Rua Than Ho Guom gan lien voi truyen thuyet vua Le Loi. Nam 1428, sau khi danh duoi giac Minh, nha vua dao thuyen tren ho Luc Thuy. Rua Vang noi len doi lai thanh kiem than ma Long Vuong da cho muon. Tu do, ho doi ten thanh Ho Hoan Kiem (Ho Tra Kiem). Rua Than duoc xem la bieu tuong cua su tru phap, chinh nghia va linh hon thu do Ha Noi.',
  skill_name = 'Sacred Shield', skill_name_vn = 'Khien Than'
WHERE name = 'Sword Turtle';

UPDATE monster_types SET
  lore = 'Chim Se Lua la hinh anh quen thuoc cua nong thon Viet Nam tu nghin doi. Tren nhung canh dong lua bat ngan cua dong bang song Hong, dan chim se bay ro ri, bao hieu mua mang boi thu. Nguoi nong dan xem chim se la ban dong hanh, giup diet sau bo bao ve mua mang. Trong van hoa dan gian, chim se tuong trung cho su gian di, can cu va tinh than lao dong.',
  skill_name = 'Rice Storm', skill_name_vn = 'Bao Lua'
WHERE name = 'Rice Sparrow';

UPDATE monster_types SET
  lore = 'Ran Tre song trong nhung bui tre lang que Bac Bo, noi ma tre la ''nguoi ban'' than thiet cua moi nha. Trong lich su, tre duoc dung lam vu khi chong giac ngoai xam - nhu coc tre cua Ngo Quyen trong tran Bach Dang lich su nam 938. Ran Tre mang trong minh suc manh cua tre Viet Nam: deo dai, ben bi va khong bao gio khuot phuc.',
  skill_name = 'Bamboo Strike', skill_name_vn = 'Don Tre'
WHERE name = 'Bamboo Snake';

UPDATE monster_types SET
  lore = 'Cao Nui song tren nhung dinh nui cao cua vung Tay Bac, noi co nhung ban lang cua nguoi Hmong, Thai, Dao. Trong van hoa dan toc thieu so, cao la con vat tinh khon va bi an, co the bien hoa va dan duong cho nhung nguoi lac trong rung sau. Cao Nui mang linh khi cua nui rung Hoang Lien Son, dinh Fansipan - noc nha Dong Duong.',
  skill_name = 'Shadow Dash', skill_name_vn = 'Bong Luot'
WHERE name = 'Mountain Fox';

UPDATE monster_types SET
  lore = 'Ech Sen sinh song trong nhung dam sen bat ngan o Bac Bo. Hoa sen la quoc hoa Viet Nam, tuong trung cho su thanh khiet - ''trong bun ma khong hoi tanh mui bun''. Ech Sen hap thu tinh hoa cua sen, co kha nang chua lanh vet thuong. Trong y hoc co truyen, sen tu la den hat deu la vi thuoc quy. Ech Sen la hien than cua suc manh chua lanh tu thien nhien.',
  skill_name = 'Lotus Heal', skill_name_vn = 'Sen Chua Lanh'
WHERE name = 'Lotus Frog';

UPDATE monster_types SET
  lore = 'Rong la bieu tuong thieng lieng nhat cua dan toc Viet Nam. Nguoi Viet tu xung la ''Con Rong Chau Tien''. Rong Sam la rong tre, chua truong thanh nhung da co suc manh phun sam set. No bay tren nhung tang may cua vung troi Bac Bo, tao ra nhung con mua nuoi song dong bang song Hong. Truyen thuyet ke rang, khi Rong Sam truong thanh, no se tro thanh Than Rong bao ve ca dan toc.',
  skill_name = 'Thunder Breath', skill_name_vn = 'Hoi Tho Sam'
WHERE name = 'Thunder Dragon';

UPDATE monster_types SET
  lore = 'Meo Ngoc la nhung con meo than bi song trong cac ngoi den chua co kinh o mien Bac. Nguoi Viet tin rang meo co kha nang nhin thay linh hon va xua duoi ta ma. Trong nhieu ngoi chua nhu chua Tran Quoc (Ha Noi), chua Bai Dinh (Ninh Binh), meo duoc xem la linh vat bao ve. Meo Ngoc mang than thai cua nhung buc tuong ngoc bi an, doi mat phat sang trong dem.',
  skill_name = 'Jade Barrier', skill_name_vn = 'Rao Chan Ngoc'
WHERE name = 'Jade Cat';

-- Mien Trung
UPDATE monster_types SET
  lore = 'Phuong May la hien than cua chim phuong hoang trong than thoai Viet Nam. No bay tren dinh deo Hai Van - ranh gioi thien nhien giua Thua Thien Hue va Da Nang, noi ma may mu bao phu quanh nam. Deo Hai Van tu xua da la ''Thien ha de nhat hung quan'' (cua ai hung vi nhat thien ha). Phuong May mang ngon lua cua mat troi mien Trung, canh no ruc chay nhu hoa phuong do.',
  skill_name = 'Solar Blaze', skill_name_vn = 'Lua Mat Troi'
WHERE name = 'Cloud Phoenix';

UPDATE monster_types SET
  lore = 'Cua Cat sinh song tren nhung bai bien dep nhat mien Trung: My Khe (Da Nang), Lang Co (Hue), An Bang (Hoi An). Voi duong bo bien dai hon 3.000km, Viet Nam co van hoa bien phong phu. Cua Cat nho be nhung nhanh nhen, la bieu tuong cua su thich nghi va ben bi cua con nguoi mien Trung truoc thien tai bao lu hang nam.',
  skill_name = 'Sand Claw', skill_name_vn = 'Vuot Cat'
WHERE name = 'Sand Crab';

UPDATE monster_types SET
  lore = 'Ma Den Long la nhung linh hon hien lanh lang dang trong pho co Hoi An vao dem. Hoi An - thanh pho co hon 400 nam lich su, tung la thuong cang quoc te sam uat nhat Dong Nam A vao the ky 16-17. Moi dem rang 14 am lich, pho co tat den, chi thap den long. Nguoi ta noi rang linh hon cua nhung thuong nhan xua van tro ve, hoa thanh anh sang den long lung linh.',
  skill_name = 'Lantern Beam', skill_name_vn = 'Tia Den Long'
WHERE name = 'Lantern Ghost';

UPDATE monster_types SET
  lore = 'Ca Bao la sinh vat huyen thoai xuat hien khi nhung con bao du doi ap vao mien Trung Viet Nam. Hang nam, mien Trung phai ganh chiu hang chuc con bao tu Bien Dong. Ngu dan tin rang Ca Bao la than ho menh, bao ve tau thuyen trong bao. Nhung con song du doi nhat chinh la luc Ca Bao dang chien dau voi ac than cua bien ca.',
  skill_name = 'Tsunami Wave', skill_name_vn = 'Song Than'
WHERE name = 'Storm Fish';

UPDATE monster_types SET
  lore = 'Ca Ngua San Ho song trong nhung ran san ho ruc ro o Cu Lao Cham - khu du tru sinh quyen the gioi cach Hoi An 15km. Vung bien nay la nha cua hon 200 loai san ho va hang tram loai ca. Ca Ngua San Ho mang ve dep muon mau cua dai duong nhiet doi, tuong trung cho su da dang sinh hoc quy gia cua bien Viet Nam.',
  skill_name = 'Coral Surge', skill_name_vn = 'Song San Ho'
WHERE name = 'Coral Seahorse';

UPDATE monster_types SET
  lore = 'Lan Hoang Cung la linh vat ky lan da duoc cham khac tren cot tru Dai Noi Hue, bong dung song day. Dai Noi la trung tam cua trieu Nguyen (1802-1945), trieu dai phong kien cuoi cung cua Viet Nam. 13 vi vua Nguyen da tri vi tai day. Lan la bieu tuong cua su thinh vuong va cong bang, chi xuat hien khi co minh quan tri quoc. Lan Hoang Cung mang suc manh cua 143 nam vuong trieu.',
  skill_name = 'Royal Quake', skill_name_vn = 'Chan Dong Hoang Cung'
WHERE name = 'Imperial Lion';

-- Mien Nam
UPDATE monster_types SET
  lore = 'Rong Song song duoi dong Mekong hung vi - con song dai thu 12 the gioi, chay qua 6 quoc gia truoc khi do ra bien tai Viet Nam. Dong bang song Cuu Long la vua lua gao cua Viet Nam, nuoi song hang chuc trieu nguoi. Rong Song la than ho menh cua dong song, bao ve mua mang va ngu dan. Nguoi dan mien Tay tin rang moi khi Rong Song tro minh, nuoc song lai dang len, mang phu sa mau mo.',
  skill_name = 'Mekong Flood', skill_name_vn = 'Lu Song Mekong'
WHERE name = 'River Dragon';

UPDATE monster_types SET
  lore = 'Khi Dua song tren nhung vuon dua bat ngan o Ben Tre - thu phu dua cua Viet Nam. Ben Tre con duoc goi la ''Xu Dua'', noi ma dua la nguon song cua nguoi dan tu bao doi. Trong khang chien, Ben Tre noi tieng voi phong trao Dong Khoi nam 1960. Khi Dua tinh nghich nhung thong minh, tuong trung cho tinh than lac quan bat khuot cua nguoi dan mien Tay.',
  skill_name = 'Coconut Smash', skill_name_vn = 'Dua Dap'
WHERE name = 'Coconut Monkey';

UPDATE monster_types SET
  lore = 'Hon Dom Dom la linh hon cua nhung con dom dom phat sang tren cac kenh rach mien Tay Nam Bo vao ban dem. Vung song nuoc Cuu Long voi hang ngan kenh rach tao nen mot mang luoi duong thuy doc dao. Dem den, hang van con dom dom dong thap sang tren nhung hang bang, tao nen canh tuong ky ao. Nguoi ta noi rang moi con dom dom la mot linh hon cua tien nhan dang soi duong.',
  skill_name = 'Spirit Flash', skill_name_vn = 'Chop Linh Hon'
WHERE name = 'Firefly Spirit';

UPDATE monster_types SET
  lore = 'Ca Sau Duoc la loai ca sau co dai an minh trong rung duoc Ca Mau - diem cuc Nam cua To quoc. Mui Ca Mau la noi dat nuoc ket thuc, noi dat lien vuon ra bien ca. Rung duoc Ca Mau la rung ngap man lon thu 2 the gioi, la he sinh thai doc dao. Ca Sau Duoc da song tai day tu hang trieu nam, la ke thong tri tuyet doi cua vung dat hoang da nhat Viet Nam.',
  skill_name = 'Death Roll', skill_name_vn = 'Cuon Chet'
WHERE name = 'Mangrove Croc';

UPDATE monster_types SET
  lore = 'Meo Cho la nhung chu meo map map, de thuong, thuong gap o cac khu cho truyen thong Sai Gon nhu Cho Ben Thanh, Cho Binh Tay, Cho An Dong. Sai Gon - thanh pho 300 nam tuoi - noi tieng voi van hoa cho truyen thong sam uat. Meo Cho duoc cac tieu thuong cung chieu, cho an uong day du, tro thanh linh vat mang lai may man cho viec buon ban.',
  skill_name = 'Lucky Purr', skill_name_vn = 'Tieng Keu May Man'
WHERE name = 'Market Cat';

UPDATE monster_types SET
  lore = 'Hoa Phuong la tinh linh cua cay phuong vi - bieu tuong cua Hai Phong (thanh pho Hoa Phuong Do) va ca mien Nam mua he. Moi thang 5-6, hoa phuong no do ruc ca goc troi, bao hieu ky nghi he va mua chia tay cua hoc sinh. Trong ky uc cua moi nguoi Viet, hoa phuong gan lien voi tuoi hoc tro, voi nhung trang luu but va nuoc mat chia ly.',
  skill_name = 'Flame Bloom', skill_name_vn = 'Hoa Lua'
WHERE name = 'Phoenix Flower';

UPDATE monster_types SET
  lore = 'Ca Chep Vua la hien than cua truyen thuyet ''Ca Chep Hoa Rong'' - mot trong nhung truyen co tich noi tieng nhat Viet Nam. Theo truyen thuyet, ca chep phai vuot qua Vu Mon (thac nuoc cao) de hoa thanh rong. Day la bieu tuong cua su kien tri, no luc vuot kho de thanh cong. Nguoi Viet thuong tha ca chep vao ngay 23 thang Chap (Tet ong Cong ong Tao) de dua ong Tao ve troi.',
  skill_name = 'Dragon Leap', skill_name_vn = 'Vuot Vu Mon'
WHERE name = 'Carp King';

UPDATE monster_types SET
  lore = 'Hon To Tien la linh hon cua nhung bac tien nhan hien ve phu ho con chau. Viet Nam co truyen thong tho cung to tien sau sac - moi gia dinh deu co ban tho gia tien. Le Vu Lan (ram thang 7), Tet Nguyen Dan, ngay gio to tien la dip con chau bay to long biet on. Nguoi Viet tin rang to tien luon o ben canh, bao ve va dan dat con chau tren moi buoc duong.',
  skill_name = 'Ancestral Blessing', skill_name_vn = 'Phuc Lanh To Tien'
WHERE name = 'Ancestor Spirit';

UPDATE monster_types SET
  lore = 'Dom Dom Sao la loai dom dom dac biet phat sang nhu nhung ngoi sao nho, bay khap moi mien dat nuoc tu Bac vao Nam. Chung xuat hien vao nhung dem trang thanh, tao nen bau troi day sao ngay tren mat dat. Tre em Viet Nam thuong chay theo bat dom dom vao nhung dem he, mot tro choi gian di nhung day ky uc tuoi tho.',
  skill_name = 'Starlight', skill_name_vn = 'Anh Sao'
WHERE name = 'Star Firefly';

-- ==========================================
-- UPDATE LANDMARK LORE
-- ==========================================

UPDATE landmarks SET
  lore = 'Ho Hoan Kiem (Ho Guom) nam giua trung tam Ha Noi, la bieu tuong nghin nam cua thu do. Truyen thuyet ke rang vua Le Loi (1385-1433) duoc Rua Than cho muon thanh kiem than de danh duoi giac Minh. Sau 10 nam khang chien (1418-1428), khi dat nuoc thai binh, Rua Vang noi len giua ho doi lai thanh kiem. Tu do ho mang ten Hoan Kiem (tra kiem). Thap Rua giua ho, Den Ngoc Son tren dao nho la nhung bieu tuong khong the thieu cua Ha Noi.',
  year_built = 'The ky 15'
WHERE name = 'Hồ Hoàn Kiếm';

UPDATE landmarks SET
  lore = 'Van Mieu Quoc Tu Giam la truong dai hoc dau tien cua Viet Nam va la mot trong nhung truong dai hoc co xua nhat the gioi. Xay dung nam 1070 duoi trieu vua Ly Thanh Tong de tho Khong Tu, nam 1076 vua Ly Nhan Tong lap Quoc Tu Giam de dao tao nhan tai cho dat nuoc. Noi day con luu giu 82 tam bia Tien si - ghi danh nhung nguoi do dat thi Dinh tu nam 1442 den 1779, duoc UNESCO cong nhan la Di san Tu lieu The gioi.',
  year_built = '1070'
WHERE name = 'Văn Miếu Quốc Tử Giám';

UPDATE landmarks SET
  lore = 'Lang Chu tich Ho Chi Minh la noi an nghi cua Bac Ho (1890-1969) - vi lanh tu kinh yeu cua dan toc Viet Nam. Bac Ho la nguoi da lanh dao nhan dan Viet Nam gianh doc lap tu tay thuc dan Phap (1945) va la nguoi sang lap nuoc Viet Nam Dan Chu Cong Hoa. Lang duoc khanh thanh ngay 29/8/1975. Moi ngay, hang nghin nguoi tu khap noi den vieng tham de bay to long kinh trong va biet on.',
  year_built = '1975'
WHERE name = 'Lăng Chủ Tịch Hồ Chí Minh';

UPDATE landmarks SET
  lore = 'Hoang Thanh Thang Long la trung tam chinh tri cua Viet Nam suot hon 1.000 nam (1010-2010). Nam 1010, vua Ly Thai To dời do tu Hoa Lu (Ninh Binh) ra Dai La va doi ten thanh Thang Long (Rong Bay Len). Noi day chung kien su thang tram cua nhieu trieu dai: Ly, Tran, Le, Mac, Nguyen. Nam 2010, Hoang Thanh duoc UNESCO cong nhan la Di san Van hoa The gioi.',
  year_built = '1010'
WHERE name = 'Hoàng Thành Thăng Long';

UPDATE landmarks SET
  lore = 'Chua Mot Cot (Dien Huu Tu) co kien truc doc nhat vo nhi - toan bo ngoi chua dat tren mot cot da duy nhat giua ho nuoc, nhu mot bong sen no tren mat nuoc. Chua duoc vua Ly Thai Tong xay nam 1049, theo giac mo thay Phat Ba Quan Am ngoi tren dai sen dua tay dat vua. Kien truc nay tuong trung cho bong hoa sen - bieu tuong cua su thanh khiet trong Phat giao va van hoa Viet.',
  year_built = '1049'
WHERE name = 'Chùa Một Cột';

UPDATE landmarks SET
  lore = 'Nha Tho Lon Ha Noi (Nha Tho Saint-Joseph) la nha tho Cong giao co nhat Ha Noi, xay dung nam 1886 theo phong cach Gothic chau Au. Nha tho la bieu chung cua su giao thoa van hoa Dong-Tay tai Viet Nam thoi ky Phap thuoc. Ngay nay, khu vuc quanh Nha Tho Lon la mot trong nhung dia diem noi tieng nhat cua Ha Noi voi cac quan ca phe, cua hang thoi trang va khong gian van hoa soi dong.',
  year_built = '1886'
WHERE name = 'Nhà Thờ Lớn Hà Nội';

UPDATE landmarks SET
  lore = 'Dai Noi Hue la hoang cung cua trieu Nguyen (1802-1945) - trieu dai phong kien cuoi cung cua Viet Nam. Xay dung tu nam 1805 duoi thoi vua Gia Long, Dai Noi rong 520 hecta voi thanh quach, cung dien, den mieu nguy nga. 13 doi vua Nguyen da tri vi tai day. Nam 1993, UNESCO cong nhan la Di san Van hoa The gioi. Dai Noi la minh chung song dong cho mot thoi ky ruc ro cua lich su Viet Nam.',
  year_built = '1805'
WHERE name = 'Đại Nội Huế';

UPDATE landmarks SET
  lore = 'Chua Thien Mu la ngoi chua co nhat va dep nhat xu Hue, toa lac tren doi Ha Khe ben bo song Huong tho mong. Chua duoc chua Nguyen Hoang xay dung nam 1601. Thap Phuoc Duyen 7 tang cao 21m la bieu tuong cua Hue. Nam 1963, Hoa thuong Thich Quang Duc da di tu chua nay truoc khi tu thieu tai Sai Gon de phan doi chinh sach dan ap Phat giao, tro thanh su kien chan dong the gioi.',
  year_built = '1601'
WHERE name = 'Chùa Thiên Mụ';

UPDATE landmarks SET
  lore = 'Cau Rong Da Nang la cay cau doc dao nhat Viet Nam voi hinh dang rong uon luon dai 666m. Khanh thanh nam 2013, moi toi thu 7 va chu nhat, dau rong phun lua va phun nuoc tao nen show trinh dien an tuong. Cau Rong la bieu tuong cua thanh pho Da Nang hien dai va nang dong - thanh pho dang song nhat Viet Nam. Rong la bieu tuong quyen luc va thinh vuong trong van hoa Viet.',
  year_built = '2013'
WHERE name = 'Cầu Rồng Đà Nẵng';

UPDATE landmarks SET
  lore = 'Pho Co Hoi An la thanh pho co duoc bao ton nguyen ven nhat Dong Nam A, voi hon 1.000 di tich kien truc tu the ky 16-19. Tu the ky 16, Hoi An la thuong cang quoc te sam uat nhat khu vuc, noi giao thuong cua thuong nhan Nhat Ban, Trung Quoc, Ha Lan, An Do. Van hoa, kien truc Hoi An la su hoa quyen tuyet dep giua Dong va Tay. UNESCO cong nhan la Di san Van hoa The gioi nam 1999.',
  year_built = 'The ky 16'
WHERE name = 'Phố Cổ Hội An';

UPDATE landmarks SET
  lore = 'Chua Cau (Cau Nhat Ban) la bieu tuong noi tieng nhat cua Hoi An, duoc thuong nhan Nhat Ban xay dung vao dau the ky 17. Cau dai 18m, co mai che, ben trong co chua tho Bac De Tran Vo - vi than bao ho nguoi di bien. Tren cau co tuong khi va tuong cho - tuong trung cho nam bat dau xay (nam Thin/khi) va nam hoan thanh (nam Tuat/cho). Chua Cau la minh chung cho moi giao thuong Viet-Nhat tu 400 nam truoc.',
  year_built = 'Dau the ky 17'
WHERE name = 'Chùa Cầu Hội An';

UPDATE landmarks SET
  lore = 'Cho Ben Thanh la bieu tuong cua Sai Gon - TP Ho Chi Minh, khu cho lon nhat va noi tieng nhat thanh pho. Cho duoc xay dung tu thoi Phap thuoc (1912-1914) tren nen cho cu co tu the ky 17. Ten ''Ben Thanh'' bat nguon tu ben song gan thanh Gia Dinh. Ngay nay, cho la diem den khong the thieu cua khach du lich, noi hoi tu am thuc, hang hoa va van hoa Sai Gon dac trung.',
  year_built = '1914'
WHERE name = 'Chợ Bến Thành';

UPDATE landmarks SET
  lore = 'Nha Tho Duc Ba Sai Gon (Vuong Cung Thanh Duong) xay dung 1877-1880, la kiet tac kien truc Roman giua long thanh pho. Moi vien gach, moi tam kinh mau deu duoc mang tu Phap sang. Hai thap chuong cao 60m la diem nhan cua trung tam Sai Gon. Phia truoc nha tho la tuong Duc Me Hoa Binh. Day la mot trong nhung cong trinh kien truc dep nhat con lai tu thoi Phap thuoc tai Viet Nam.',
  year_built = '1880'
WHERE name = 'Nhà Thờ Đức Bà';

UPDATE landmarks SET
  lore = 'Dinh Doc Lap (nay la Dinh Thong Nhat) la noi chung kien thoi khac lich su trong dai: 11h30 ngay 30/4/1975, xe tang quan Giai phong huc do cong Dinh, ket thuc 30 nam chien tranh, thong nhat dat nuoc. Truoc do, dinh la noi lam viec cua Tong thong Viet Nam Cong Hoa. Xay dung nam 1966 theo thiet ke cua KTS Ngo Viet Thu, dinh la su ket hop hai hoa giua kien truc hien dai va truyen thong Viet.',
  year_built = '1966'
WHERE name = 'Dinh Độc Lập';

UPDATE landmarks SET
  lore = 'Buu Dien Trung Tam Sai Gon xay dung 1886-1891 theo thiet ke cua KTS noi tieng Gustave Eiffel (nguoi thiet ke thap Eiffel). Day la mot trong nhung cong trinh kien truc Phap dep nhat tai Viet Nam voi tran nha vom cao, cua kinh mau va nhung ban do co tu the ky 19. Ben trong buu dien co buc chan dung Chu tich Ho Chi Minh. Ngay nay, buu dien van hoat dong va la diem du lich hap dan.',
  year_built = '1891'
WHERE name = 'Bưu Điện Trung Tâm';

UPDATE landmarks SET
  lore = 'Chua Vinh Nghiem la mot trong nhung ngoi chua lon va dep nhat Sai Gon, duoc xay dung nam 1964 theo phong cach kien truc Phat giao Viet Nam truyen thong. Chua la trung tam Phat giao quan trong cua mien Nam, noi dien ra nhieu su kien Phat giao lon. Kien truc chua mang dam dau an van hoa Viet voi mai cong, rong phuong va nhung buc tuong Phat tinh xao.',
  year_built = '1964'
WHERE name = 'Chùa Vĩnh Nghiêm';

UPDATE landmarks SET
  lore = 'Vinh Ha Long la ky quan thien nhien the gioi voi gan 2.000 hon dao da voi noi tren mat bien xanh ngoc bich. Theo truyen thuyet, Vinh Ha Long la noi rong me mang dan rong con xuong de giup nguoi Viet danh giac. Nhung vien ngoc rong phun ra bien thanh cac hon dao, tao nen buc tuong thanh thien nhien bao ve bo bien. UNESCO cong nhan 2 lan vao 1994 va 2000.',
  year_built = 'Hang trieu nam'
WHERE name = 'Vịnh Hạ Long';

UPDATE landmarks SET
  lore = 'Den Hung la noi tho cung cac Vua Hung - nhung vi vua dau tien da dung nuoc Van Lang, nha nuoc dau tien cua dan toc Viet Nam cach day khoang 4.000 nam. Le hoi Den Hung (10/3 am lich) la ngay Quoc Gio, ca nuoc huong ve Phu Tho de tuong nho cong on dung nuoc. Cau noi ''Cac Vua Hung da co cong dung nuoc, Bac chau ta phai cung nhau giu lay nuoc'' da tro thanh kim chi nam cua dan toc.',
  year_built = 'Khoang 4.000 nam truoc'
WHERE name = 'Đền Hùng';

UPDATE landmarks SET
  lore = 'Thanh Dia My Son la quanh the den thap Cham Pa lon nhat Viet Nam va Dong Nam A, xay dung tu the ky 4 den the ky 13. Day la trung tam ton giao va chinh tri cua vuong quoc Cham Pa co dai - mot nen van minh ruc ro tung ton tai tren dat mien Trung Viet Nam. Kien truc bang gach Cham voi ky thuat xay dung doc dao (khong dung vua ket dinh) van la bi an den ngay nay. UNESCO cong nhan nam 1999.',
  year_built = 'The ky 4'
WHERE name = 'Thánh Địa Mỹ Sơn';

UPDATE landmarks SET
  lore = 'Chua Bai Dinh la quan the chua lon nhat Dong Nam A, toa lac tai Gia Vien, Ninh Binh. Khu vuc Bai Dinh co ca chua co (xay dung tu thoi Ly, the ky 11) va chua moi (xay dung 2003-2014). Chua moi co nhung ky luc an tuong: tuong Phat bang dong lon nhat Dong Nam A (100 tan), hanh lang La Han dai nhat chau A voi 500 tuong. Noi day la trung tam Phat giao lon nhat Viet Nam hien dai.',
  year_built = 'The ky 11 (chua co), 2014 (chua moi)'
WHERE name = 'Chùa Bái Đính';
