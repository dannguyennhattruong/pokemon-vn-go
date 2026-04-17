const API_URL = '/api';

let authToken = localStorage.getItem('pokemon_vn_token');

async function api(path, options = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (authToken) headers['Authorization'] = `Bearer ${authToken}`;

  const res = await fetch(`${API_URL}${path}`, { ...options, headers });
  const data = await res.json();

  if (!res.ok) throw new Error(data.error || 'API Error');
  return data;
}

// Detect Telegram Mini App
const isTMA = !!(window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.initData);

const API = {
  // Auth
  register: (username, email, password) =>
    api('/auth/register', { method: 'POST', body: JSON.stringify({ username, email, password }) }),

  login: (username, password) =>
    api('/auth/login', { method: 'POST', body: JSON.stringify({ username, password }) }),

  telegramLogin: () =>
    api('/auth/telegram/login', { method: 'POST', body: JSON.stringify({ initData: window.Telegram.WebApp.initData }) }),

  // Monsters
  getPokedex: () => api('/monsters/pokedex'),

  getWildMonsters: (lat, lng, radius = 500) =>
    api(`/monsters/wild?lat=${lat}&lng=${lng}&radius=${radius}`),

  catchMonster: (spawnId) =>
    api(`/monsters/catch/${spawnId}`, { method: 'POST' }),

  getInventory: () => api('/monsters/inventory'),

  // Spawn
  spawnMonsters: (lat, lng) =>
    api('/spawn/generate', { method: 'POST', body: JSON.stringify({ lat, lng }) }),

  // Landmarks
  getNearbyLandmarks: (lat, lng, radius = 5000) =>
    api(`/landmarks/nearby?lat=${lat}&lng=${lng}&radius=${radius}`),

  visitPokestop: (landmarkId, playerLat, playerLng) =>
    api(`/landmarks/visit/${landmarkId}`, { method: 'POST', body: JSON.stringify({ player_lat: playerLat, player_lng: playerLng }) }),

  // Battle
  wildBattle: (playerMonsterId) =>
    api('/battle/wild', { method: 'POST', body: JSON.stringify({ player_monster_id: playerMonsterId }) }),

  // Shop
  getShopItems: () => api('/shop/items'),
  buyItem: (itemId, quantity = 1) =>
    api('/shop/buy', { method: 'POST', body: JSON.stringify({ item_id: itemId, quantity }) }),
  getPlayerItems: () => api('/shop/inventory'),
  useItem: (itemId, monsterId) =>
    api('/shop/use', { method: 'POST', body: JSON.stringify({ item_id: itemId, monster_id: monsterId }) }),
  sellMonster: (monsterId) =>
    api('/shop/sell-monster', { method: 'POST', body: JSON.stringify({ monster_id: monsterId }) }),

  // Daily
  claimDaily: () => api('/daily/claim', { method: 'POST' }),
  getDailyStatus: () => api('/daily/status'),

  // Evolution
  checkEvolution: (monsterId) => api(`/evolution/check/${monsterId}`),
  evolveMonster: (monsterId) => api(`/evolution/evolve/${monsterId}`, { method: 'POST' }),
  getEvolutionTree: () => api('/evolution/tree'),

  // Moves
  getMonsterMoves: (monsterId) => api(`/battle/moves/${monsterId}`),

  // Eggs
  getMyEggs: () => api('/eggs/my'),
  obtainEgg: () => api('/eggs/obtain', { method: 'POST' }),
  walkEggs: (distance) => api('/eggs/walk', { method: 'POST', body: JSON.stringify({ distance }) }),

  // Leaderboard
  getLeaderboard: (category = 'level') => api(`/leaderboard/${category}`),

  // Events
  getActiveEvents: () => api('/events/active'),
  getAllEvents: () => api('/events/all'),

  // Friends
  getMyFriendCode: () => api('/friends/code'),
  addFriend: (code) => api('/friends/add', { method: 'POST', body: JSON.stringify({ friend_code: code }) }),
  addFriendByUsername: (username) => api('/friends/add', { method: 'POST', body: JSON.stringify({ username }) }),
  removeFriend: (id) => api(`/friends/remove/${id}`, { method: 'DELETE' }),
  getFriendsList: () => api('/friends/list'),
  heartbeat: (lat, lng) => api('/friends/heartbeat', { method: 'POST', body: JSON.stringify({ lat, lng }) }),
  goOffline: () => api('/friends/offline', { method: 'POST' }),
  toggleLocation: () => api('/friends/toggle-location', { method: 'POST' }),
  offerTrade: (toId, myMonId, wantMonId) =>
    api('/friends/trade/offer', { method: 'POST', body: JSON.stringify({ to_player_id: toId, my_monster_id: myMonId, want_monster_id: wantMonId }) }),
  acceptTrade: (tradeId) => api(`/friends/trade/accept/${tradeId}`, { method: 'POST' }),
  getPendingTrades: () => api('/friends/trade/pending'),

  // Breeding
  startBreeding: (p1, p2) => api('/breeding/start', { method: 'POST', body: JSON.stringify({ parent1_id: p1, parent2_id: p2 }) }),
  getBreedingStatus: () => api('/breeding/status'),
  collectBreeding: (id) => api(`/breeding/collect/${id}`, { method: 'POST' }),

  // Achievements
  getAllAchievements: () => api('/achievements/all'),
  checkAchievements: () => api('/achievements/check', { method: 'POST' }),

  // Gacha
  spin: () => api('/gacha/spin', { method: 'POST' }),
  openMysteryBox: () => api('/gacha/mystery-box', { method: 'POST' }),
  getCollection: () => api('/gacha/collection'),
  getQuiz: () => api('/gacha/quiz'),
  answerQuiz: (qId, answer) => api('/gacha/quiz/answer', { method: 'POST', body: JSON.stringify({ question_id: qId, answer }) }),

  // POIs (real-world places)
  getNearbyPOIs: (lat, lng, radius = 800) => api(`/pois/nearby?lat=${lat}&lng=${lng}&radius=${radius}`),
  visitPOI: (poiId, category, lat, lng, poiLat, poiLng) =>
    api('/pois/visit', { method: 'POST', body: JSON.stringify({ poi_id: poiId, category, lat, lng, poi_lat: poiLat, poi_lng: poiLng }) }),

  // Gym
  getGymInfo: (landmarkId) => api(`/gym/${landmarkId}`),
  battleGym: (gymLeaderId, playerMonsterId) =>
    api(`/gym/battle/${gymLeaderId}`, { method: 'POST', body: JSON.stringify({ player_monster_id: playerMonsterId }) }),
  getMyBadges: () => api('/gym/badges/my'),

  // Quests
  getActiveQuests: () => api('/quests/active'),
  updateQuestProgress: (category, amount = 1) =>
    api('/quests/progress', { method: 'POST', body: JSON.stringify({ category, amount }) }),
  claimQuest: (questId) => api(`/quests/claim/${questId}`, { method: 'POST' }),
};
