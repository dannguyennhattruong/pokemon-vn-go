// Internationalization - Vietnamese, English, Korean
const LANG = {
  vi: {
    // Splash
    splash_sub: 'POKEMON',
    splash_main: 'VN GO',
    splash_tagline: 'Kham pha Viet Nam • Bat quai vat huyen thoai',
    splash_play: 'THAM GIA CUOC PHIEU LUU',
    splash_sound_note: '🔊 Nhac nen se phat khi vao game',

    // Auth
    login_title: 'Bat dau hanh trinh',
    register_title: 'Tao tai khoan',
    username: 'Ten dang nhap',
    password: 'Mat khau',
    email: 'Email',
    no_account: 'Chua co tai khoan?',
    has_account: 'Da co tai khoan?',
    register_now: 'Dang ky ngay',
    login_now: 'Dang nhap',
    fill_all: 'Vui long nhap day du thong tin',

    // HUD
    radar: 'Radar',
    pokedex: 'Pokedex',
    bag: 'Tui do',
    battle: 'Battle',
    quest: 'Quest',
    location: 'Vi tri',

    // Sidebar
    profile: 'Ho so',
    shop: 'Cua hang',
    spin: 'Quay',
    box: 'Hop',
    eggs: 'Trung',
    breeding: 'Lai tao',
    collection: 'Suu tap',
    quiz: 'Quiz',
    friends: 'Ban be',
    achievements: 'Thanh tich',
    leaderboard: 'Xep hang',
    events: 'Su kien',
    daily_reward: 'Thuong ngay',
    sound: 'ON',
    logout: 'Thoat',

    // Encounter
    throw_pokeball: 'Nem Pokeball!',
    try_again: 'Thu lai!',
    run_away: 'Bo chay',
    caught: 'Bat duoc',
    escaped: 'Quai vat da chay mat!',
    tap_timing: 'Tap khi vong tron thu nho vua khop!',
    excellent: 'EXCELLENT!',
    great: 'GREAT!',
    nice: 'NICE!',
    miss: 'MISS...',

    // Battle
    fight: 'CHIEN DAU',
    choose_monster: 'Chon quai vat:',
    next_turn: 'Luot tiep',
    victory: 'CHIEN THANG!',
    defeat: 'THAT BAI!',
    close: 'Dong',
    critical: 'CHI MANG!',
    super_effective: 'Sieu hieu qua!',

    // Shop
    buy: 'Mua',
    not_enough_gold: 'Khong du gold!',
    buy_success: 'Mua thanh cong',
    your_items: 'Items cua ban',
    use: 'Dung',

    // General
    monsters: 'quai vat',
    caught_lower: 'da bat',
    free: 'FREE',
    today: 'hom nay',
    claim: 'Nhan',
    loading: 'Dang tai...',
    gps_updating: 'Dang lay vi tri...',
    gps_updated: 'Da cap nhat vi tri!',
    too_far: 'Qua xa! Di lai gan hon.',
    already_claimed: 'Da nhan thuong hom nay!',
    come_back_tomorrow: 'Quay lai ngay mai.',
    checkin: 'Check-in & Training',
    claim_reward: 'Nhan thuong hom nay!',

    // Pokemon types
    type_fire: '🔥 Hoa',
    type_water: '💧 Nuoc',
    type_earth: '🌍 Dat',
    type_wind: '💨 Gio',
    type_spirit: '👻 Linh',

    // Rarity
    rarity_common: 'Thuong',
    rarity_uncommon: 'Hi huu',
    rarity_rare: 'Quy hiem',
    rarity_legendary: 'Huyen thoai',

    // Region
    region_north: '🏔️ Mien Bac',
    region_central: '🏖️ Mien Trung',
    region_south: '🌴 Mien Nam',

    // Extra
    throwing: 'Dang nem...',
    no_items: 'Chua co item nao.',
    buy_at_shop: 'Mua tai Shop!',
    no_monsters: 'Chua co quai vat nao.',
    go_catch: 'Hay di tim va bat chung!',
    confirm_sell: 'Ban chac muon ban',
    wild: 'hoang da',
    battle_start: 'Tran chien bat dau!',
    default_location: 'Dung vi tri mac dinh',
    no_location: 'Chua co vi tri',
    searching: 'Dang tim quai vat quanh day...',
    no_eggs: 'Chua co trung nao.',
    visit_pokestop_eggs: 'Ghe Pokestop de nhan trung!',
    no_events: 'Chua co su kien nao',
    no_friends: 'Chua co ban be.',
    add_friend_hint: 'Them ban bang ma hoac username!',
    friend_added: 'Da them ban',
    copied: 'Da copy!',
    evolve: 'Tien hoa',
    cannot_evolve: 'Quai vat nay khong the tien hoa',
    need_level: 'Can Lv.',
    to_evolve: 'de tien hoa thanh',
    evolve_now: 'Tien hoa ngay!',
    later: 'De sau',
    move_closer: 'Di lai gan hon',
    auto: 'AUTO',
    pause: 'PAUSE',
    new_move_learned: 'New move',
    can_evolve_to: 'Can evolve to',
    sell: 'Ban',
    daily_claimed: 'Da nhan thuong hom nay!',
    claim_now: 'Nhan thuong ngay!',
    find_monsters: 'Tim kiem',
    egg_hatched: 'Trung no!',
    select_monster: 'Chon quai vat de dung',
    challenge_gym: 'Thach dau Gym Leader!',
    finding_opponent: 'Dang tim doi thu...',
    legend: 'Truyen thuyet',

    // Tutorial
    tutorial_welcome: 'Chao mung den Pokemon VN GO!',
    tutorial_welcome_text: 'Kham pha Viet Nam, bat quai vat huyen thoai lay cam hung tu van hoa va lich su Viet Nam.',
    tutorial_search: 'Tim kiem quai vat',
    tutorial_search_text: 'Bam nut Tim Kiem o giua man hinh de quai vat xuat hien quanh ban. Chung se di chuyen tren ban do!',
    tutorial_catch: 'Bat quai vat',
    tutorial_catch_text: 'Tap vao quai vat tren ban do, roi Nem Pokeball de bat. Quai vat cang hiem thi cang kho bat!',
    tutorial_battle: 'Chien dau',
    tutorial_battle_text: 'Dung quai vat da bat de chien dau. Thang tran de nhan XP, Gold va level up.',
    tutorial_gym: 'Gym Leader',
    tutorial_gym_text: 'Tap vao Gym tren ban do de thach dau Gym Leader. Thu thap 8 huy chuong de tro thanh bac thay!',
    tutorial_menu: 'Menu',
    tutorial_menu_text: 'Bam nut ☰ goc trai de mo menu voi tat ca chuc nang: Shop, Trung, Lai tao, Ban be, va nhieu hon!',
    tutorial_start: 'Bat dau choi!',
    tutorial_next: 'Tiep theo',

    // Language
    language: 'Ngon ngu',
    lang_vi: '🇻🇳 Tieng Viet',
    lang_en: '🇺🇸 English',
    lang_ko: '🇰🇷 한국어',
  },

  en: {
    splash_sub: 'POKEMON',
    splash_main: 'VN GO',
    splash_tagline: 'Explore Vietnam • Catch legendary monsters',
    splash_play: 'START YOUR ADVENTURE',
    splash_sound_note: '🔊 Background music will play',

    login_title: 'Start your journey',
    register_title: 'Create account',
    username: 'Username',
    password: 'Password',
    email: 'Email',
    no_account: "Don't have an account?",
    has_account: 'Already have an account?',
    register_now: 'Register now',
    login_now: 'Login',
    fill_all: 'Please fill in all fields',

    radar: 'Radar',
    pokedex: 'Pokedex',
    bag: 'Bag',
    battle: 'Battle',
    quest: 'Quest',
    location: 'Location',

    profile: 'Profile',
    shop: 'Shop',
    spin: 'Spin',
    box: 'Box',
    eggs: 'Eggs',
    breeding: 'Breeding',
    collection: 'Collection',
    quiz: 'Quiz',
    friends: 'Friends',
    achievements: 'Achievements',
    leaderboard: 'Ranking',
    events: 'Events',
    daily_reward: 'Daily',
    sound: 'ON',
    logout: 'Logout',

    throw_pokeball: 'Throw Pokeball!',
    try_again: 'Try again!',
    run_away: 'Run away',
    caught: 'Caught',
    escaped: 'Monster escaped!',
    tap_timing: 'Tap when the circle aligns!',
    excellent: 'EXCELLENT!',
    great: 'GREAT!',
    nice: 'NICE!',
    miss: 'MISS...',

    fight: 'BATTLE',
    choose_monster: 'Choose your monster:',
    next_turn: 'Next turn',
    victory: 'VICTORY!',
    defeat: 'DEFEAT!',
    close: 'Close',
    critical: 'CRITICAL!',
    super_effective: 'Super effective!',

    buy: 'Buy',
    not_enough_gold: 'Not enough gold!',
    buy_success: 'Purchase successful',
    your_items: 'Your items',
    use: 'Use',

    monsters: 'monsters',
    caught_lower: 'caught',
    free: 'FREE',
    today: 'today',
    claim: 'Claim',
    loading: 'Loading...',
    gps_updating: 'Getting location...',
    gps_updated: 'Location updated!',
    too_far: 'Too far! Move closer.',
    already_claimed: 'Already claimed today!',
    come_back_tomorrow: 'Come back tomorrow.',
    checkin: 'Check-in & Training',
    claim_reward: 'Claim today\'s reward!',

    type_fire: '🔥 Fire',
    type_water: '💧 Water',
    type_earth: '🌍 Earth',
    type_wind: '💨 Wind',
    type_spirit: '👻 Spirit',

    rarity_common: 'Common',
    rarity_uncommon: 'Uncommon',
    rarity_rare: 'Rare',
    rarity_legendary: 'Legendary',

    region_north: '🏔️ North',
    region_central: '🏖️ Central',
    region_south: '🌴 South',

    throwing: 'Throwing...',
    no_items: 'No items yet.',
    buy_at_shop: 'Buy at Shop!',
    no_monsters: 'No monsters yet.',
    go_catch: 'Go catch some!',
    confirm_sell: 'Are you sure you want to sell',
    wild: 'wild',
    battle_start: 'Battle starts!',
    default_location: 'Using default location',
    no_location: 'No location',
    searching: 'Searching for monsters nearby...',
    no_eggs: 'No eggs yet.',
    visit_pokestop_eggs: 'Visit Pokestops to get eggs!',
    no_events: 'No events',
    no_friends: 'No friends yet.',
    add_friend_hint: 'Add by code or username!',
    friend_added: 'Friend added',
    copied: 'Copied!',
    evolve: 'Evolve',
    cannot_evolve: 'This monster cannot evolve',
    need_level: 'Need Lv.',
    to_evolve: 'to evolve into',
    evolve_now: 'Evolve now!',
    later: 'Later',
    move_closer: 'Move closer',
    auto: 'AUTO',
    pause: 'PAUSE',
    new_move_learned: 'New move',
    can_evolve_to: 'Can evolve to',
    sell: 'Sell',
    daily_claimed: 'Already claimed today!',
    claim_now: 'Claim now!',
    find_monsters: 'Search',
    egg_hatched: 'Egg hatched!',
    select_monster: 'Select monster to use',
    challenge_gym: 'Challenge Gym Leader!',
    finding_opponent: 'Finding opponent...',
    legend: 'Lore',

    // Tutorial
    tutorial_welcome: 'Welcome to Pokemon VN GO!',
    tutorial_welcome_text: 'Explore Vietnam and catch legendary monsters inspired by Vietnamese culture and history.',
    tutorial_search: 'Search for monsters',
    tutorial_search_text: 'Tap the Search button in the center to make monsters appear nearby. They will move around the map!',
    tutorial_catch: 'Catch monsters',
    tutorial_catch_text: 'Tap a monster on the map, then throw a Pokeball to catch it. Rarer monsters are harder to catch!',
    tutorial_battle: 'Battle',
    tutorial_battle_text: 'Use your caught monsters to battle. Win battles to earn XP, Gold and level up.',
    tutorial_gym: 'Gym Leader',
    tutorial_gym_text: 'Tap a Gym on the map to challenge the Gym Leader. Collect 8 badges to become a master!',
    tutorial_menu: 'Menu',
    tutorial_menu_text: 'Tap the ☰ button to open the menu with all features: Shop, Eggs, Breeding, Friends, and more!',
    tutorial_start: 'Start playing!',
    tutorial_next: 'Next',

    language: 'Language',
    lang_vi: '🇻🇳 Tieng Viet',
    lang_en: '🇺🇸 English',
    lang_ko: '🇰🇷 한국어',
  },

  ko: {
    splash_sub: '포켓몬',
    splash_main: 'VN GO',
    splash_tagline: '베트남 탐험 • 전설의 몬스터를 잡아라',
    splash_play: '모험 시작하기',
    splash_sound_note: '🔊 배경 음악이 재생됩니다',

    login_title: '여정을 시작하세요',
    register_title: '계정 만들기',
    username: '사용자 이름',
    password: '비밀번호',
    email: '이메일',
    no_account: '계정이 없으신가요?',
    has_account: '이미 계정이 있으신가요?',
    register_now: '회원가입',
    login_now: '로그인',
    fill_all: '모든 정보를 입력해주세요',

    radar: '레이더',
    pokedex: '도감',
    bag: '가방',
    battle: '배틀',
    quest: '퀘스트',
    location: '위치',

    profile: '프로필',
    shop: '상점',
    spin: '룰렛',
    box: '상자',
    eggs: '알',
    breeding: '교배',
    collection: '컬렉션',
    quiz: '퀴즈',
    friends: '친구',
    achievements: '업적',
    leaderboard: '순위',
    events: '이벤트',
    daily_reward: '일일보상',
    sound: 'ON',
    logout: '로그아웃',

    throw_pokeball: '포켓볼 던지기!',
    try_again: '다시 시도!',
    run_away: '도망가기',
    caught: '잡았다',
    escaped: '몬스터가 도망갔다!',
    tap_timing: '원이 맞을 때 탭하세요!',
    excellent: 'EXCELLENT!',
    great: 'GREAT!',
    nice: 'NICE!',
    miss: 'MISS...',

    fight: '배틀',
    choose_monster: '몬스터를 선택하세요:',
    next_turn: '다음 턴',
    victory: '승리!',
    defeat: '패배!',
    close: '닫기',
    critical: '크리티컬!',
    super_effective: '효과가 뛰어나다!',

    buy: '구매',
    not_enough_gold: '골드가 부족합니다!',
    buy_success: '구매 성공',
    your_items: '내 아이템',
    use: '사용',

    monsters: '몬스터',
    caught_lower: '포획',
    free: 'FREE',
    today: '오늘',
    claim: '받기',
    loading: '로딩중...',
    gps_updating: '위치 확인중...',
    gps_updated: '위치 업데이트!',
    too_far: '너무 멀어요! 가까이 오세요.',
    already_claimed: '오늘 이미 받았습니다!',
    come_back_tomorrow: '내일 다시 오세요.',
    checkin: '체크인 & 훈련',
    claim_reward: '오늘의 보상 받기!',

    type_fire: '🔥 불',
    type_water: '💧 물',
    type_earth: '🌍 땅',
    type_wind: '💨 바람',
    type_spirit: '👻 영혼',

    rarity_common: '일반',
    rarity_uncommon: '희귀',
    rarity_rare: '레어',
    rarity_legendary: '전설',

    region_north: '🏔️ 북부',
    region_central: '🏖️ 중부',
    region_south: '🌴 남부',

    throwing: '던지는 중...',
    no_items: '아이템이 없습니다.',
    buy_at_shop: '상점에서 구매하세요!',
    no_monsters: '몬스터가 없습니다.',
    go_catch: '몬스터를 잡으러 가세요!',
    confirm_sell: '정말 판매하시겠습니까',
    wild: '야생',
    battle_start: '배틀 시작!',
    default_location: '기본 위치 사용',
    no_location: '위치 없음',
    searching: '주변 몬스터 검색중...',
    no_eggs: '알이 없습니다.',
    visit_pokestop_eggs: '포켓스톱을 방문하여 알을 받으세요!',
    no_events: '이벤트 없음',
    no_friends: '친구가 없습니다.',
    add_friend_hint: '코드나 이름으로 추가하세요!',
    friend_added: '친구 추가됨',
    copied: '복사됨!',
    evolve: '진화',
    cannot_evolve: '이 몬스터는 진화할 수 없습니다',
    need_level: 'Lv.',
    to_evolve: '에 진화 가능',
    evolve_now: '지금 진화!',
    later: '나중에',
    move_closer: '더 가까이 이동',
    auto: 'AUTO',
    pause: 'PAUSE',
    new_move_learned: '새 기술',
    can_evolve_to: '진화 가능',
    sell: '판매',
    daily_claimed: '오늘 이미 받았습니다!',
    claim_now: '지금 받기!',
    find_monsters: '검색',
    egg_hatched: '알이 부화했다!',
    select_monster: '사용할 몬스터 선택',
    challenge_gym: '체육관 도전!',
    finding_opponent: '상대 찾는중...',
    legend: '전설',

    // Tutorial
    tutorial_welcome: '포켓몬 VN GO에 오신 것을 환영합니다!',
    tutorial_welcome_text: '베트남을 탐험하고 베트남 문화와 역사에서 영감을 받은 전설의 몬스터를 잡아보세요.',
    tutorial_search: '몬스터 검색',
    tutorial_search_text: '화면 중앙의 검색 버튼을 탭하면 주변에 몬스터가 나타납니다. 맵에서 이동합니다!',
    tutorial_catch: '몬스터 잡기',
    tutorial_catch_text: '맵의 몬스터를 탭한 후 포켓볼을 던져 잡으세요. 희귀한 몬스터일수록 잡기 어렵습니다!',
    tutorial_battle: '배틀',
    tutorial_battle_text: '잡은 몬스터로 배틀하세요. 승리하면 XP, 골드를 얻고 레벨업합니다.',
    tutorial_gym: '체육관 리더',
    tutorial_gym_text: '맵의 체육관을 탭하여 리더에게 도전하세요. 8개의 뱃지를 모아 마스터가 되세요!',
    tutorial_menu: '메뉴',
    tutorial_menu_text: '☰ 버튼을 탭하여 상점, 알, 교배, 친구 등 모든 기능이 있는 메뉴를 여세요!',
    tutorial_start: '시작하기!',
    tutorial_next: '다음',

    language: '언어',
    lang_vi: '🇻🇳 Tieng Viet',
    lang_en: '🇺🇸 English',
    lang_ko: '🇰🇷 한국어',
  },
};

let currentLang = localStorage.getItem('pokemon_vn_lang') || 'en';

function t(key) {
  return LANG[currentLang]?.[key] || LANG.vi[key] || key;
}

function setLang(lang) {
  currentLang = lang;
  localStorage.setItem('pokemon_vn_lang', lang);
  applyLanguage();
}

function applyLanguage() {
  // Splash
  const splashPlay = document.querySelector('.splash-play-text');
  if (splashPlay) splashPlay.textContent = t('splash_play');
  const splashTag = document.querySelector('.splash-tagline');
  if (splashTag) splashTag.textContent = t('splash_tagline');
  const splashSnd = document.querySelector('.splash-footer span');
  if (splashSnd) splashSnd.textContent = t('splash_sound_note');

  // Auth
  document.querySelectorAll('.btn-primary span').forEach(el => {
    if (el.textContent.includes('hanh trinh') || el.textContent.includes('journey') || el.textContent.includes('여정'))
      el.textContent = t('login_title');
    if (el.textContent.includes('Tao tai khoan') || el.textContent.includes('Create') || el.textContent.includes('계정'))
      el.textContent = t('register_title');
  });

  // Bottom nav
  const navLabels = document.querySelectorAll('.gnav-label');
  const navKeys = ['pokedex', 'bag', 'radar', 'battle', 'quest'];
  navLabels.forEach((el, i) => { if (navKeys[i]) el.textContent = t(navKeys[i]); });

  // Sidebar tiles
  const tiles = document.querySelectorAll('.gs-tile-t');
  const tileKeys = ['profile', 'shop', 'spin', 'box', 'eggs', 'breeding', 'collection', 'quiz'];
  tiles.forEach((el, i) => { if (tileKeys[i]) el.textContent = t(tileKeys[i]); });

  // Sidebar menu
  const menuBtns = document.querySelectorAll('.gs-menu button');
  const menuKeys = ['friends', 'achievements', 'leaderboard', 'events', 'daily_reward'];
  menuBtns.forEach((el, i) => {
    if (menuKeys[i]) {
      const icon = el.querySelector('span')?.textContent || '';
      el.innerHTML = `<span>${icon}</span> ${t(menuKeys[i])}`;
    }
  });
}
