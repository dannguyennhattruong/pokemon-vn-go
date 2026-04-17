// ==========================================
// GAME STATE
// ==========================================
let map, playerMarker, playerCircle;
let playerData = null;
let playerLat = null, playerLng = null;
let monsterMarkers = [];
let landmarkMarkers = [];
let currentEncounter = null;
let pokedexData = [];
let battleData = null;
let battleRoundIndex = 0;
let battleAutoMode = false;
let battleAutoInterval = null;
let wildMonsters = []; // live monster data with movement
let monsterMoveInterval = null;
const MONSTER_RANGE = 500; // meters - appear/disappear range

const MONSTER_EMOJI = {
  'Golden Buffalo': '🐃', 'Sword Turtle': '🐢', 'Rice Sparrow': '🐦',
  'Bamboo Snake': '🐍', 'Mountain Fox': '🦊', 'Lotus Frog': '🐸',
  'Thunder Dragon': '🐲', 'Jade Cat': '🐱', 'Cloud Phoenix': '🦅',
  'Sand Crab': '🦀', 'Lantern Ghost': '👻', 'Storm Fish': '🐟',
  'Coral Seahorse': '🐴', 'Imperial Lion': '🦁', 'River Dragon': '🐉',
  'Coconut Monkey': '🐒', 'Firefly Spirit': '✨', 'Mangrove Croc': '🐊',
  'Market Cat': '🐈', 'Phoenix Flower': '🌺', 'Carp King': '🐠',
  'Ancestor Spirit': '👼', 'Star Firefly': '🌟',
  // Wave 2
  'Moon Bear': '🐻', 'Paddy Dragonfly': '🦟', 'Bronze Drum Beetle': '🪲',
  'Water Buffalo Spirit': '🐃', 'Red River Eel': '🐍', 'Champa Dancer': '💃',
  'Typhoon Bird': '🕊️', 'Pearl Oyster': '🦪', 'Incense Serpent': '🐍',
  'Dragon Boat Warrior': '⚔️', 'Mekong Catfish': '🐟', 'Ao Dai Fairy': '🧚',
  'Rubber Tree Ent': '🌳', 'Saigon Street Dog': '🐕', 'Floating Market Spirit': '🛶',
  'Bamboo Flute Spirit': '🎵', 'Banh Mi Hamster': '🐹', 'Pho Dragon': '🍜',
  'Coffee Owl': '🦉', 'Ao Lac Warrior': '🗡️',
  // Evolutions
  'Fire Hawk': '🦅', 'Bamboo Cobra': '🐍', 'Lotus Guardian': '🪷',
  'Divine Cat': '😼', 'Iron Crab': '🦀', 'Lantern Wraith': '👻',
  'Coconut King': '🦍', 'Fortune Cat': '🐱', 'Star Spirit': '💫',
  'Chef Mouse': '🐭', 'Cuisine Dragon': '🐲',
};

const LANDMARK_EMOJI = { gym: '⚔️', pokestop: '🔵' };

// ==========================================
// AUTH
// ==========================================
function showLogin() {
  document.getElementById('login-form').style.display = 'block';
  document.getElementById('register-form').style.display = 'none';
  document.getElementById('auth-error').textContent = '';
}

function showRegister() {
  document.getElementById('login-form').style.display = 'none';
  document.getElementById('register-form').style.display = 'block';
  document.getElementById('auth-error').textContent = '';
}

async function login() {
  try {
    const username = document.getElementById('login-username').value.trim();
    const password = document.getElementById('login-password').value;
    if (!username || !password) return showAuthError(t('fill_all'));
    const data = await API.login(username, password);
    authToken = data.token;
    playerData = data.player;
    localStorage.setItem('pokemon_vn_token', authToken);
    startGame();
  } catch (err) { showAuthError(err.message); }
}

async function register() {
  try {
    const username = document.getElementById('reg-username').value.trim();
    const email = document.getElementById('reg-email').value.trim();
    const password = document.getElementById('reg-password').value;
    if (!username || !email || !password) return showAuthError(t('fill_all'));
    const data = await API.register(username, email, password);
    authToken = data.token;
    playerData = data.player;
    localStorage.setItem('pokemon_vn_token', authToken);
    startGame();
  } catch (err) { showAuthError(err.message); }
}

function showAuthError(msg) {
  const el = document.getElementById('auth-error');
  el.textContent = msg;
}

function logout() {
  authToken = null;
  playerData = null;
  localStorage.removeItem('pokemon_vn_token');
  document.getElementById('auth-screen').style.display = 'flex';
  document.getElementById('game-screen').style.display = 'none';
  initParticles();
}

// ==========================================
// GAME INIT
// ==========================================
function startGame() {
  document.getElementById('auth-screen').style.display = 'none';
  document.getElementById('game-screen').style.display = 'block';
  destroyParticles();
  updateHUD();
  initMap();
  initMapAmbient();
  applyLanguage();

  // Show tutorial for first time players
  if (!localStorage.getItem('pokemon_vn_tutorial_done')) {
    setTimeout(() => showTutorial(), 500);
  } else {
    // Auto-show daily login
    setTimeout(() => openDaily(), 1000);
  }

  // Update notifications periodically
  setTimeout(() => updateNotifications(), 3000);
  setInterval(updateNotifications, 60000);

  // Start heartbeat (online status + location sharing)
  startHeartbeat();
  startFriendMapRefresh();
}

function initMap() {
  if (map) return;

  // Load cached location first (instant, no permission needed)
  const cachedLat = parseFloat(localStorage.getItem('pokemon_vn_lat'));
  const cachedLng = parseFloat(localStorage.getItem('pokemon_vn_lng'));
  const startLat = cachedLat || 21.0285;
  const startLng = cachedLng || 105.8524;

  map = L.map('map', { zoomControl: false, attributionControl: false }).setView([startLat, startLng], 16);
  L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', { maxZoom: 19 }).addTo(map);

  // Use cached location immediately if available
  if (cachedLat && cachedLng) {
    onLocationUpdate({ coords: { latitude: cachedLat, longitude: cachedLng } });
  }

  // Use TMA LocationManager if available, fallback to browser GPS
  if (isTMA && window.Telegram.WebApp.LocationManager) {
    initTMALocation();
  } else if (navigator.geolocation) {
    navigator.geolocation.watchPosition(onLocationUpdate, onLocationError, {
      enableHighAccuracy: true, maximumAge: 30000, timeout: 15000,
    });
  } else if (!cachedLat) {
    onLocationUpdate({ coords: { latitude: 21.0285, longitude: 105.8524 } });
  }
}

function onLocationUpdate(pos) {
  playerLat = pos.coords.latitude;
  playerLng = pos.coords.longitude;

  // Cache location for next open (no re-request needed)
  localStorage.setItem('pokemon_vn_lat', playerLat);
  localStorage.setItem('pokemon_vn_lng', playerLng);

  if (!playerMarker) {
    const playerIcon = L.divIcon({
      className: 'marker-player-container',
      html: '<div class="marker-player"></div>',
      iconSize: [18, 18], iconAnchor: [9, 9],
    });
    playerMarker = L.marker([playerLat, playerLng], { icon: playerIcon }).addTo(map);
    playerCircle = L.circle([playerLat, playerLng], { radius: 200, className: 'player-radius', weight: 1 }).addTo(map);
    map.setView([playerLat, playerLng], 16);
    loadNearby();
    setInterval(loadNearby, 30000);
  } else {
    playerMarker.setLatLng([playerLat, playerLng]);
    playerCircle.setLatLng([playerLat, playerLng]);
    // Track walking for eggs
    trackWalking(playerLat, playerLng);
  }
}

function onLocationError() {
  showToast('📍', t('default_location'));
  onLocationUpdate({ coords: { latitude: 21.0285, longitude: 105.8524 } });
}

// ==========================================
// LOAD NEARBY
// ==========================================
async function loadNearby() {
  if (!playerLat || !playerLng) return;
  await Promise.all([loadWildMonsters(), loadLandmarks(), loadPOIs()]);
}

// ==========================================
// REAL-WORLD POIs (from OpenStreetMap)
// ==========================================
let poiMarkers = [];
let poiLoaded = false;

async function loadPOIs() {
  if (!playerLat || !playerLng) return;
  // Only load once per area (cache on server side)
  try {
    const pois = await API.getNearbyPOIs(playerLat, playerLng, 800);

    // Remove old POI markers
    poiMarkers.forEach(m => map.removeLayer(m));
    poiMarkers = [];

    pois.forEach(poi => {
      const isGym = poi.type === 'gym';
      const markerSize = isGym ? 28 : 22;

      const icon = L.divIcon({
        className: 'marker-poi',
        html: `<div class="poi-marker ${isGym ? 'poi-gym' : 'poi-stop'}" style="width:${markerSize}px;height:${markerSize}px">${poi.icon}</div>`,
        iconSize: [markerSize, markerSize],
        iconAnchor: [markerSize / 2, markerSize / 2],
      });

      const marker = L.marker([poi.lat, poi.lng], { icon })
        .addTo(map)
        .on('click', () => openPOI(poi));

      poiMarkers.push(marker);
    });

    poiLoaded = true;
  } catch (err) { console.error('POI load error:', err); }
}

let currentPOI = null;

function openPOI(poi) {
  currentPOI = poi;
  sfx.play('menu_open');
  haptic('light');

  // Create POI detail modal if not exists
  let modal = document.getElementById('poi-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'poi-modal';
    modal.className = 'modal';
    modal.onclick = (e) => { if (e.target === modal) modal.style.display = 'none'; };
    modal.innerHTML = `<div class="modal-content" style="max-width:380px"><div id="poi-detail"></div></div>`;
    document.getElementById('modal-container').appendChild(modal);
  }

  const isGym = poi.type === 'gym';
  const typeBadge = isGym
    ? '<span class="info-tag" style="background:rgba(255,45,85,0.12);color:#ff2d55;border:1px solid rgba(255,45,85,0.2)">⚔️ GYM</span>'
    : '<span class="info-tag" style="background:rgba(0,212,255,0.12);color:#00d4ff;border:1px solid rgba(0,212,255,0.2)">🔵 POKESTOP</span>';

  const tagsHtml = (poi.tags || []).map(t => `<span class="poi-tag">${t}</span>`).join('');

  // Extra info
  let extraHtml = '';
  if (poi.address) extraHtml += `<div class="poi-extra-row">📍 ${poi.address}</div>`;
  if (poi.openHours) extraHtml += `<div class="poi-extra-row">🕐 ${poi.openHours}</div>`;
  if (poi.phone) extraHtml += `<div class="poi-extra-row">📞 ${poi.phone}</div>`;
  if (poi.cuisine) extraHtml += `<div class="poi-extra-row">🍽️ ${poi.cuisine}</div>`;
  if (poi.brand) extraHtml += `<div class="poi-extra-row">🏷️ ${poi.brand}</div>`;

  // Calculate distance to POI
  const poiDist = (playerLat && playerLng) ? getDistance(playerLat, playerLng, poi.lat, poi.lng) : null;
  const inRange = poiDist !== null && poiDist <= 200;
  const distLabel = poiDist !== null ? `${Math.round(poiDist)}m` : '';
  const distColor = inRange ? '#00ff88' : '#ff2d55';

  const rewardHtml = poi.reward
    ? `<div class="poi-reward-preview">${t('claim')}: ${poi.reward.balls > 0 ? `🔴 x${poi.reward.balls}` : ''} ${poi.reward.gold > 0 ? `🪙 ${poi.reward.gold}G` : ''}</div>`
    : '';

  document.getElementById('poi-detail').innerHTML = `
    <button onclick="closeModal('poi-modal')" class="btn-close" style="position:absolute;top:12px;right:12px">✕</button>
    <div class="poi-header">
      <div class="poi-icon-big">${poi.icon}</div>
      <div>
        <h2 class="poi-title">${poi.name}</h2>
        <div class="poi-category">${poi.category}</div>
      </div>
    </div>
    <div class="poi-type-row">${typeBadge} ${poiDist !== null ? `<span class="info-tag" style="background:rgba(${inRange ? '0,255,136' : '255,45,85'},0.1);color:${distColor};border:1px solid ${distColor}33;margin-left:0.3rem">📍 ${distLabel}</span>` : ''}</div>
    <div class="poi-tags">${tagsHtml}</div>
    <p class="poi-desc">${poi.desc}</p>
    ${extraHtml ? `<div class="poi-extras">${extraHtml}</div>` : ''}
    ${rewardHtml}
    <button class="btn btn-primary poi-claim-btn" id="poi-claim-btn" onclick="claimPOI()" ${!inRange ? 'disabled style="opacity:0.4"' : ''}>
      <span>${!inRange ? `📍 ${t('move_closer')} (${distLabel})` : isGym ? `⚔️ ${t('checkin')}` : `🎁 ${t('claim_reward')}`}</span>
    </button>
    <div id="poi-claim-result" class="poi-claim-result"></div>
  `;

  modal.style.display = 'flex';
}

async function claimPOI() {
  if (!currentPOI) return;
  const btn = document.getElementById('poi-claim-btn');
  btn.disabled = true;

  try {
    const result = await API.visitPOI(currentPOI.id, currentPOI.category, playerLat, playerLng, currentPOI.lat, currentPOI.lng);
    const resultEl = document.getElementById('poi-claim-result');

    if (result.too_far) {
      resultEl.innerHTML = `<span style="color:#ff2d55">📍 ${result.message}</span>`;
      sfx.play('escape');
      haptic('error');
    } else if (result.already_visited) {
      resultEl.innerHTML = `<span style="color:rgba(255,255,255,0.4)">⏰ ${result.message}</span>`;
      sfx.play('escape');
      haptic('error');
    } else {
      playerData.pokeballs = result.pokeballs;
      playerData.gold = result.gold;
      updateHUD();
      resultEl.innerHTML = `<span style="color:#00ff88">✅ +${result.pokeballs_gained} Pokeball +${result.gold_gained}G</span>`;
      sfx.play('catch');
      haptic('success');
      showCatchEffect();
      trackQuest('pokestop');
      API.obtainEgg().then(r => { if (r.obtained) showToast('🥚', `${t('egg_hatched')} ${r.tier}km!`); }).catch(() => {});
    }
  } catch (err) {
    document.getElementById('poi-claim-result').textContent = err.message;
  }
  btn.disabled = false;
}

async function loadWildMonsters() {
  try {
    // Fetch from server with larger radius (monsters can wander in/out)
    const monsters = await API.getWildMonsters(playerLat, playerLng, 1500);

    // Merge with existing data to keep movement state
    const existingIds = new Set(wildMonsters.map(m => m.id));
    const newIds = new Set(monsters.map(m => m.id));

    // Add new monsters with movement data
    monsters.forEach(m => {
      if (!existingIds.has(m.id)) {
        m.currentLat = m.lat;
        m.currentLng = m.lng;
        m.speedFactor = getSpeedByType(m.type, m.rarity);
        m.dirAngle = Math.random() * Math.PI * 2;
        m.dirChangeTimer = 0;
        m.visible = false;
        m.marker = null;
        wildMonsters.push(m);
      }
    });

    // Remove monsters no longer from server
    wildMonsters = wildMonsters.filter(m => {
      if (!newIds.has(m.id)) {
        if (m.marker) map.removeLayer(m.marker);
        return false;
      }
      return true;
    });

    // Start movement loop if not already
    if (!monsterMoveInterval) {
      monsterMoveInterval = setInterval(updateMonsterPositions, 1000);
    }

    // Initial visibility check
    updateMonsterVisibility();
  } catch (err) { console.error('Load monsters error:', err); }
}

function getSpeedByType(type, rarity) {
  // Base speed in degrees per second (~meters)
  const base = {
    wind: 0.00008,
    fire: 0.00006,
    water: 0.00005,
    spirit: 0.00007,
    earth: 0.00003,
  }[type] || 0.00004;

  // Rare/legendary move slower (harder to chase)
  const rarityMult = { common: 1.2, uncommon: 1.0, rare: 0.7, legendary: 0.5 }[rarity] || 1.0;
  return base * rarityMult;
}

function updateMonsterPositions() {
  if (!playerLat || !playerLng) return;

  wildMonsters.forEach(m => {
    // Change direction periodically (every 3-8 seconds)
    m.dirChangeTimer++;
    if (m.dirChangeTimer > 3 + Math.random() * 5) {
      m.dirChangeTimer = 0;
      const dxFromSpawn = m.lat - m.currentLat;
      const dyFromSpawn = m.lng - m.currentLng;
      const distFromSpawn = Math.sqrt(dxFromSpawn * dxFromSpawn + dyFromSpawn * dyFromSpawn);

      if (distFromSpawn > 0.003) {
        m.dirAngle = Math.atan2(dxFromSpawn, dyFromSpawn) + (Math.random() - 0.5) * 0.5;
      } else {
        m.dirAngle += (Math.random() - 0.5) * 2.0;
      }
    }

    // Calculate target position
    const targetLat = m.currentLat + Math.sin(m.dirAngle) * m.speedFactor;
    const targetLng = m.currentLng + Math.cos(m.dirAngle) * m.speedFactor;

    // Smooth interpolation (lerp)
    m.currentLat += (targetLat - m.currentLat) * 0.3;
    m.currentLng += (targetLng - m.currentLng) * 0.3;

    // Smooth marker movement using CSS transition on the icon element
    if (m.marker) {
      const newPos = map.latLngToLayerPoint([m.currentLat, m.currentLng]);
      const icon = m.marker._icon;
      if (icon) {
        icon.style.transition = 'transform 0.9s linear';
        m.marker.setLatLng([m.currentLat, m.currentLng]);
      } else {
        m.marker.setLatLng([m.currentLat, m.currentLng]);
      }
    }
  });

  // Check visibility
  updateMonsterVisibility();
}

function updateMonsterVisibility() {
  if (!playerLat || !playerLng) return;

  wildMonsters.forEach(m => {
    const dist = getDistance(playerLat, playerLng, m.currentLat, m.currentLng);
    m.distance = dist; // update for encounter display

    if (dist <= MONSTER_RANGE && !m.visible) {
      // Came into range - show on map
      m.visible = true;
      const bgClass = `sprite-${m.type}`;
      const rarityClass = `marker-rarity-${m.rarity}`;
      const shinyClass = m.is_shiny ? 'shiny-marker' : '';
      const shinyLabel = m.is_shiny ? '<div style="position:absolute;top:-6px;right:-6px;font-size:0.6rem">✨</div>' : '';
      const emoji = MONSTER_EMOJI[m.name] || '❓';
      const icon = L.divIcon({
        className: `marker-monster ${rarityClass} ${shinyClass}`,
        html: `<div class="marker-div ${bgClass}" style="width:44px;height:44px;border:2px solid rgba(255,255,255,0.2)">${emoji}${shinyLabel}</div>`,
        iconSize: [44, 44], iconAnchor: [22, 22],
      });
      m.marker = L.marker([m.currentLat, m.currentLng], { icon })
        .addTo(map)
        .on('click', () => openEncounter(m));

    } else if (dist > MONSTER_RANGE && m.visible) {
      // Out of range - remove from map
      m.visible = false;
      if (m.marker) {
        map.removeLayer(m.marker);
        m.marker = null;
      }
    }
  });
}

function getDistance(lat1, lng1, lat2, lng2) {
  // Haversine formula - returns meters
  const R = 6371000;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

async function loadLandmarks() {
  try {
    const landmarks = await API.getNearbyLandmarks(playerLat, playerLng, 5000);
    landmarkMarkers.forEach(m => map.removeLayer(m));
    landmarkMarkers = [];

    landmarks.forEach(lm => {
      const emoji = LANDMARK_EMOJI[lm.type] || '📍';
      const icon = L.divIcon({
        className: 'marker-landmark',
        html: emoji,
        iconSize: [30, 30], iconAnchor: [15, 15],
      });
      const marker = L.marker([lm.lat, lm.lng], { icon })
        .addTo(map).on('click', () => openLandmark(lm));
      landmarkMarkers.push(marker);
    });
  } catch (err) { console.error('Load landmarks error:', err); }
}

// ==========================================
// ENCOUNTER (with pokeball animation)
// ==========================================
function openEncounter(monster) {
  currentEncounter = monster;
  const emoji = MONSTER_EMOJI[monster.name] || '❓';

  // Set scene theme
  const scene = document.getElementById('encounter-scene');
  scene.className = `enc-scene scene-${monster.type}`;

  // Generate particles based on type
  generateEncounterParticles(monster.type);

  // Monster sprite
  const sprite = document.getElementById('encounter-sprite');
  sprite.className = `enc-sprite sprite-${monster.type} ${monster.is_shiny ? 'shiny-sprite' : ''}`;
  sprite.textContent = MONSTER_EMOJI[monster.name] || '❓';

  document.getElementById('encounter-name').textContent = monster.name_vn;
  document.getElementById('encounter-name-en').textContent = monster.name;
  document.getElementById('encounter-info').innerHTML = `
    <span class="info-tag type-${monster.type}">${typeNameVN(monster.type)}</span>
    <span class="info-tag rarity-${monster.rarity}">${rarityNameVN(monster.rarity)}</span>
    <span class="info-tag" style="background:rgba(255,255,255,0.1);color:rgba(255,255,255,0.6)">${Math.round(monster.distance || 0)}m</span>
    ${monster.is_shiny ? '<span class="shiny-badge">✨ SHINY</span>' : ''}
  `;
  document.getElementById('encounter-stats').innerHTML = `
    <div class="enc-stat"><span class="enc-stat-val" style="color:#68d391">❤️</span><span class="enc-stat-label">HP</span></div>
    <div class="enc-stat"><span class="enc-stat-val" style="color:#fc8181">⚔️</span><span class="enc-stat-label">ATK</span></div>
    <div class="enc-stat"><span class="enc-stat-val" style="color:#63b3ed">🛡️</span><span class="enc-stat-label">DEF</span></div>
    <div class="enc-stat"><span class="enc-stat-val" style="color:#ffd93d">⚡</span><span class="enc-stat-label">SPD</span></div>
  `;
  document.getElementById('encounter-result').textContent = '';
  document.getElementById('encounter-result').className = 'enc-result';

  const catchBtn = document.getElementById('catch-btn');
  catchBtn.disabled = false;
  catchBtn.innerHTML = `<div class="enc-pokeball"><div class="enc-pb-top"></div><div class="enc-pb-mid"></div><div class="enc-pb-dot"></div><div class="enc-pb-bot"></div></div><span>${t('throw_pokeball')}</span>`;

  document.getElementById('encounter-modal').style.display = 'block';
}

function generateEncounterParticles(type) {
  const container = document.getElementById('enc-particles');
  container.innerHTML = '';

  const configs = {
    fire: { count: 20, colors: ['#ff4500', '#ff6a00', '#ffd700', '#ff3300'], emoji: ['🔥', '✨', '💥'], minSize: 3, maxSize: 8 },
    water: { count: 25, colors: ['#4299e1', '#63b3ed', '#90cdf4', '#bee3f8'], emoji: ['💧', '💦', '🫧'], minSize: 2, maxSize: 6 },
    earth: { count: 15, colors: ['#8b7335', '#a68b3a', '#c4a84a', '#6b5d2e'], emoji: ['🍃', '🌿', '🪨'], minSize: 3, maxSize: 7 },
    wind: { count: 22, colors: ['#68d391', '#9ae6b4', '#c6f6d5', '#fff'], emoji: ['🍃', '💨', '🌸'], minSize: 2, maxSize: 5 },
    spirit: { count: 18, colors: ['#b794f4', '#9f7aea', '#d6bcfa', '#e9d8fd'], emoji: ['✨', '👻', '💫', '🌙'], minSize: 2, maxSize: 6 },
  };

  const cfg = configs[type] || configs.spirit;

  for (let i = 0; i < cfg.count; i++) {
    const el = document.createElement('div');
    const useEmoji = Math.random() < 0.3;

    if (useEmoji) {
      el.className = 'enc-particle';
      el.textContent = cfg.emoji[Math.floor(Math.random() * cfg.emoji.length)];
      el.style.fontSize = `${0.6 + Math.random() * 1}rem`;
    } else {
      el.className = 'enc-particle';
      const size = cfg.minSize + Math.random() * (cfg.maxSize - cfg.minSize);
      el.style.width = `${size}px`;
      el.style.height = `${size}px`;
      el.style.background = cfg.colors[Math.floor(Math.random() * cfg.colors.length)];
      el.style.opacity = 0.3 + Math.random() * 0.5;
    }

    el.style.left = `${Math.random() * 100}%`;
    el.style.bottom = `${-10 + Math.random() * 20}%`;
    el.style.animationDuration = `${3 + Math.random() * 5}s`;
    el.style.animationDelay = `${Math.random() * 4}s`;

    container.appendChild(el);
  }
}

// Catch timing minigame
let catchTimingActive = false;
let catchTimingScore = 0;

function startCatchMinigame() {
  catchTimingActive = true;

  // Replace encounter content with timing circle
  const actionsEl = document.querySelector('.enc-actions');
  actionsEl.innerHTML = `
    <div class="catch-ring-container" onclick="onCatchTap()">
      <div class="catch-ring-outer"></div>
      <div class="catch-ring-target"></div>
      <div class="catch-ring-shrink" id="catch-ring-shrink"></div>
      <div class="catch-ring-sprite sprite-${currentEncounter.type}">${MONSTER_EMOJI[currentEncounter.name] || '❓'}</div>
    </div>
    <div class="catch-timing-label">${t('tap_timing')}</div>
    <div class="catch-grade" id="catch-grade"></div>
  `;
  sfx.play('click');
  haptic('impact');
}

function onCatchTap() {
  if (!catchTimingActive) return;
  catchTimingActive = false;

  // Get shrinking ring position
  const ring = document.getElementById('catch-ring-shrink');
  if (!ring) return;

  const style = getComputedStyle(ring);
  const inset = parseFloat(style.insetInlineStart || style.left || '0');
  // inset range: 0 (outer) to ~10 (inner target)
  // Score based on how close to target (10px inset)
  const accuracy = Math.abs(inset - 10);

  const gradeEl = document.getElementById('catch-grade');

  if (accuracy < 3) {
    catchTimingScore = 1.5; // Excellent - 50% bonus catch rate
    gradeEl.innerHTML = '<span class="catch-grade-excellent">EXCELLENT!</span>';
    sfx.play('catch');
  } else if (accuracy < 6) {
    catchTimingScore = 1.25; // Great - 25% bonus
    gradeEl.innerHTML = '<span class="catch-grade-great">GREAT!</span>';
    sfx.play('click');
  } else if (accuracy < 10) {
    catchTimingScore = 1.0; // Nice - normal
    gradeEl.innerHTML = '<span class="catch-grade-nice">NICE!</span>';
    sfx.play('click');
  } else {
    catchTimingScore = 0.7; // Miss - penalty
    gradeEl.innerHTML = '<span class="catch-grade-miss">MISS...</span>';
    sfx.play('escape');
  }

  haptic('impact');
  setTimeout(() => throwPokeball(), 800);
}

async function throwPokeball() {
  if (!currentEncounter) return;

  // Restore actions UI
  const actionsEl = document.querySelector('.enc-actions');
  actionsEl.innerHTML = `
    <button onclick="startCatchMinigame()" class="enc-catch-btn" id="catch-btn" disabled>
      <span>${t('throwing')}</span>
    </button>
    <button onclick="closeEncounter()" class="enc-run-btn">${t('run_away')} →</button>
  `;

  const catchBtn = document.getElementById('catch-btn');

  // Show pokeball animation
  const pokeballAnim = document.getElementById('pokeball-anim');
  const pokeballBall = document.getElementById('pokeball-ball');
  pokeballAnim.style.display = 'flex';

  // Phase 1: Throw
  sfx.play('pokeball_throw');
  haptic('impact');
  pokeballBall.className = 'pokeball-ball pokeball-throwing';
  await sleep(800);

  // Phase 2: Shake
  sfx.play('pokeball_shake');
  pokeballBall.className = 'pokeball-ball pokeball-shaking';
  await sleep(1500);

  const resultEl = document.getElementById('encounter-result');

  try {
    const result = await API.catchMonster(currentEncounter.id);

    if (result.caught) {
      // Phase 3: Caught!
      pokeballBall.className = 'pokeball-ball pokeball-caught';
      await sleep(600);
      pokeballAnim.style.display = 'none';

      resultEl.className = 'enc-result result-caught';
      const goldText = result.gold_gained ? ` +${result.gold_gained}G` : '';
      resultEl.textContent = `🎉 ${t('caught')} ${currentEncounter.name_vn}! +${result.xp_gained} XP${goldText}`;
      playerData.experience += result.xp_gained;
      playerData.gold = (playerData.gold || 0) + (result.gold_gained || 0);
      playerData.pokeballs--;
      updateHUD();
      sfx.play('catch');
      haptic('success');
      showToast('🎉', `${t('caught')} ${currentEncounter.name_vn}! +${result.xp_gained}XP${goldText}`);

      // Track quests + achievements
      trackQuest('catch');
      if (['rare', 'legendary'].includes(currentEncounter.rarity)) trackQuest('catch_rare');
      if (result.is_shiny) trackQuest('catch_shiny');
      setTimeout(checkAchievementsQuietly, 1000);
      showCatchEffect();

      // Remove caught monster from live list
      const caughtId = currentEncounter.id;
      const caughtMon = wildMonsters.find(m => m.id === caughtId);
      if (caughtMon && caughtMon.marker) map.removeLayer(caughtMon.marker);
      wildMonsters = wildMonsters.filter(m => m.id !== caughtId);

      setTimeout(() => { closeEncounter(); }, 2500);
    } else {
      // Phase 3: Escaped!
      pokeballBall.className = 'pokeball-ball pokeball-escaped';
      await sleep(500);
      pokeballAnim.style.display = 'none';

      sfx.play('escape');
      haptic('error');
      resultEl.className = 'enc-result result-escaped';
      resultEl.textContent = `💨 ${t('escaped')}`;
      playerData.pokeballs--;
      updateHUD();

      catchBtn.disabled = false;
      catchBtn.onclick = () => startCatchMinigame();
      catchBtn.innerHTML = `<div class="enc-pokeball"><div class="enc-pb-top"></div><div class="enc-pb-mid"></div><div class="enc-pb-dot"></div><div class="enc-pb-bot"></div></div><span>${t('try_again')}</span>`;
    }
  } catch (err) {
    pokeballAnim.style.display = 'none';
    resultEl.className = 'enc-result result-escaped';
    resultEl.textContent = err.message;
    catchBtn.disabled = false;
    catchBtn.style.animation = 'catch-pulse 2s ease-in-out infinite';
    catchBtn.innerHTML = `<div class="enc-pokeball"><div class="enc-pb-top"></div><div class="enc-pb-mid"></div><div class="enc-pb-dot"></div><div class="enc-pb-bot"></div></div><span>${t('throw_pokeball')}</span>`;
  }
}

function closeEncounter() {
  currentEncounter = null;
  document.getElementById('encounter-modal').style.display = 'none';
  document.getElementById('pokeball-anim').style.display = 'none';
  document.getElementById('enc-particles').innerHTML = '';
}

function showCatchEffect() {
  const overlay = document.getElementById('catch-overlay');
  const container = document.getElementById('catch-sparkles');
  overlay.style.display = 'block';
  container.innerHTML = '';
  const sparkles = ['✨', '🌟', '⭐', '💫', '🎉', '🎊'];
  for (let i = 0; i < 15; i++) {
    const el = document.createElement('div');
    el.className = 'catch-sparkle';
    el.textContent = sparkles[Math.floor(Math.random() * sparkles.length)];
    el.style.left = `${30 + Math.random() * 40}%`;
    el.style.top = `${30 + Math.random() * 30}%`;
    el.style.animationDelay = `${Math.random() * 0.5}s`;
    el.style.fontSize = `${1 + Math.random() * 1.5}rem`;
    container.appendChild(el);
  }
  setTimeout(() => { overlay.style.display = 'none'; container.innerHTML = ''; }, 1500);
}

// ==========================================
// LANDMARKS (with lore)
// ==========================================
let currentLandmark = null;

function openLandmark(landmark) {
  currentLandmark = landmark;
  document.getElementById('landmark-icon').textContent = landmark.type === 'gym' ? '⚔️' : '🔵';
  document.getElementById('landmark-name').textContent = landmark.name;
  document.getElementById('landmark-desc').textContent = landmark.description;

  // Year built
  const yearEl = document.getElementById('landmark-year');
  if (landmark.year_built) {
    yearEl.textContent = `📅 ${landmark.year_built}`;
    yearEl.style.display = 'block';
  } else {
    yearEl.style.display = 'none';
  }

  // Lore
  const loreEl = document.getElementById('landmark-lore');
  if (landmark.lore) {
    loreEl.textContent = landmark.lore;
    loreEl.style.display = 'block';
  } else {
    loreEl.style.display = 'none';
  }

  const typeLabel = document.getElementById('landmark-type-label');
  const visitBtn = document.getElementById('landmark-visit-btn');
  document.getElementById('landmark-result').textContent = '';

  if (landmark.type === 'pokestop') {
    typeLabel.innerHTML = '<span class="info-tag" style="background:rgba(66,153,225,0.2);color:#63b3ed">POKESTOP</span>';
    visitBtn.style.display = 'flex';
  } else {
    typeLabel.innerHTML = `
      <span class="info-tag" style="background:rgba(233,69,96,0.2);color:#fc8181">GYM</span>
      <button class="btn btn-primary" onclick="closeModal('landmark-modal'); openGymInfo(${landmark.id})" style="margin-top:0.5rem;padding:0.6rem">
        ⚔️ ${t('challenge_gym')}
      </button>
    `;
    visitBtn.style.display = 'none';
  }

  document.getElementById('landmark-modal').style.display = 'flex';
}

async function visitPokestop() {
  if (!currentLandmark) return;
  try {
    const result = await API.visitPokestop(currentLandmark.id, playerLat, playerLng);
    const resultEl = document.getElementById('landmark-result');

    if (result.too_far) {
      resultEl.innerHTML = `<span style="color:#ff2d55">📍 ${result.message}</span>`;
      sfx.play('escape');
      haptic('error');
      return;
    }

    playerData.pokeballs += result.pokeballs_gained;
    playerData.gold = (playerData.gold || 0) + (result.gold_gained || 0);
    updateHUD();
    resultEl.textContent = `+${result.pokeballs_gained} Pokeball! +${result.gold_gained}G`;
    showToast('🔵', `+${result.pokeballs_gained} Pokeball +${result.gold_gained}G`);
    trackQuest('pokestop');
    API.obtainEgg().then(r => { if (r.obtained) showToast('🥚', `${t('egg_hatched')} ${r.tier}km!`); }).catch(() => {});
  } catch (err) {
    document.getElementById('landmark-result').textContent = err.message;
  }
}

// ==========================================
// MONSTER DETAIL (with lore)
// ==========================================
function openMonsterDetail(monster) {
  const emoji = MONSTER_EMOJI[monster.name] || '❓';
  const bgClass = `sprite-${monster.type}`;

  document.getElementById('detail-bg').className = `encounter-bg encounter-bg-${monster.type}`;
  document.getElementById('detail-sprite').className = `monster-sprite ${bgClass}`;
  document.getElementById('detail-sprite').style.animation = 'monster-float 2.5s ease-in-out infinite';
  document.getElementById('detail-sprite').textContent = MONSTER_EMOJI[monster.name] || '❓';
  document.getElementById('detail-name').textContent = monster.name_vn;
  document.getElementById('detail-name-en').textContent = `#${String(monster.id).padStart(3, '0')} ${monster.name}`;
  document.getElementById('detail-tags').innerHTML = `
    <span class="info-tag type-${monster.type}">${typeNameVN(monster.type)}</span>
    <span class="info-tag rarity-${monster.rarity}">${rarityNameVN(monster.rarity)}</span>
    ${monster.region ? `<span class="info-tag" style="background:rgba(255,255,255,0.08);color:var(--text-dim)">${regionNameVN(monster.region)}</span>` : ''}
  `;

  const hp = monster.base_hp || monster.hp;
  const atk = monster.base_attack || monster.attack;
  const def = monster.base_defense || monster.defense;
  const spd = monster.base_speed || monster.speed;

  document.getElementById('detail-stats-grid').innerHTML = `
    <div class="detail-stat-item"><span class="detail-stat-icon">❤️</span><div class="detail-stat-info"><span class="detail-stat-val" style="color:#68d391">${hp}</span><span class="detail-stat-name">HP</span></div></div>
    <div class="detail-stat-item"><span class="detail-stat-icon">⚔️</span><div class="detail-stat-info"><span class="detail-stat-val" style="color:#fc8181">${atk}</span><span class="detail-stat-name">ATK</span></div></div>
    <div class="detail-stat-item"><span class="detail-stat-icon">🛡️</span><div class="detail-stat-info"><span class="detail-stat-val" style="color:#63b3ed">${def}</span><span class="detail-stat-name">DEF</span></div></div>
    <div class="detail-stat-item"><span class="detail-stat-icon">⚡</span><div class="detail-stat-info"><span class="detail-stat-val" style="color:#ffd93d">${spd}</span><span class="detail-stat-name">SPD</span></div></div>
  `;

  // Skill
  const skillEl = document.getElementById('detail-skill');
  if (monster.skill_name_vn) {
    skillEl.innerHTML = `
      <span class="detail-skill-icon">💥</span>
      <div class="detail-skill-info">
        <h4>${monster.skill_name_vn}</h4>
        <p>${monster.skill_name}</p>
      </div>
    `;
    skillEl.style.display = 'flex';
  } else {
    skillEl.style.display = 'none';
  }

  // Lore
  const loreEl = document.getElementById('detail-lore');
  if (monster.lore) {
    loreEl.innerHTML = `<h4>📜 ${t('legend') || 'Lore'}</h4><p>${monster.lore}</p>`;
    loreEl.style.display = 'block';
  } else {
    loreEl.style.display = 'none';
  }

  document.getElementById('monster-detail-modal').style.display = 'flex';
}

// ==========================================
// POKEDEX
// ==========================================
async function openPokedex() {
  document.getElementById('pokedex-modal').style.display = 'flex';
  if (pokedexData.length === 0) {
    pokedexData = await API.getPokedex();
  }
  document.getElementById('pokedex-count').textContent = `${pokedexData.length} ${t('monsters')}`;
  document.getElementById('pokedex-search').value = '';
  renderPokedex(pokedexData);
}

function filterPokedex(region, btnEl) {
  document.querySelectorAll('#pokedex-modal .tab').forEach(t => t.classList.remove('active'));
  btnEl.classList.add('active');
  const filtered = region === 'all' ? pokedexData : pokedexData.filter(m => m.region === region || m.region === null);
  document.getElementById('pokedex-search').value = '';
  renderPokedex(filtered);
}

function searchPokedex(query) {
  const q = query.toLowerCase();
  renderPokedex(pokedexData.filter(m => m.name_vn.toLowerCase().includes(q) || m.name.toLowerCase().includes(q) || m.type.includes(q)));
}

let currentPokedexList = [];

function renderPokedex(monsters) {
  currentPokedexList = monsters;
  const list = document.getElementById('pokedex-list');
  if (monsters.length === 0) {
    list.innerHTML = `<div class="empty-state"><div class="empty-state-icon">🔍</div><div class="empty-state-text">${t('no_monsters')}</div></div>`;
    return;
  }
  const maxStat = 250;
  list.innerHTML = monsters.map((m, i) => {
    return `
      <div class="monster-card ${getCardRarityClass(m.rarity)}" style="animation-delay:${i * 0.03}s;cursor:pointer" onclick="haptic('light'); openMonsterDetail(currentPokedexList[${i}])">
        <div class="monster-sprite-small sprite-${m.type}">${MONSTER_EMOJI[m.name] || '❓'}</div>
        <div class="monster-card-info">
          <h3>${m.name_vn}</h3>
          <div class="subtitle">#${String(m.id).padStart(3, '0')} ${m.name} &bull; ${typeNameVN(m.type)}</div>
          <div class="stats">
            <span class="stat-item stat-hp">HP ${m.base_hp}<span class="stat-bar"><span class="stat-bar-fill" style="width:${(m.base_hp / maxStat) * 100}%"></span></span></span>
            <span class="stat-item stat-atk">ATK ${m.base_attack}<span class="stat-bar"><span class="stat-bar-fill" style="width:${(m.base_attack / maxStat) * 100}%"></span></span></span>
          </div>
        </div>
        <span class="rarity-badge rarity-${m.rarity}">${rarityNameVN(m.rarity)}</span>
      </div>`;
  }).join('');
}

// ==========================================
// INVENTORY (with tabs: Monsters + Items)
// ==========================================
let inventoryMonsters = [];

function switchInventoryTab(tab, btnEl) {
  document.querySelectorAll('#inventory-modal .tab').forEach(t => t.classList.remove('active'));
  btnEl.classList.add('active');

  if (tab === 'monsters') {
    document.getElementById('inventory-monsters-tab').style.display = 'block';
    document.getElementById('inventory-items-tab').style.display = 'none';
  } else {
    document.getElementById('inventory-monsters-tab').style.display = 'none';
    document.getElementById('inventory-items-tab').style.display = 'block';
    loadInventoryItems();
  }
}

async function openInventory() {
  document.getElementById('inventory-modal').style.display = 'flex';
  // Reset to monsters tab
  document.querySelectorAll('#inventory-modal .tab').forEach(t => t.classList.remove('active'));
  document.querySelector('#inventory-modal .tab').classList.add('active');
  document.getElementById('inventory-monsters-tab').style.display = 'block';
  document.getElementById('inventory-items-tab').style.display = 'none';
  await loadInventoryMonsters();
}

async function loadInventoryMonsters() {
  try {
    inventoryMonsters = await API.getInventory();
    const list = document.getElementById('inventory-list');
    document.getElementById('inventory-count').textContent = `${inventoryMonsters.length} ${t('monsters')}`;

    if (inventoryMonsters.length === 0) {
      list.innerHTML = `<div class="empty-state"><div class="empty-state-icon">🎒</div><div class="empty-state-text">${t('no_monsters')}<br>${t('go_catch')}</div></div>`;
      return;
    }
    list.innerHTML = inventoryMonsters.map((m, i) => {
      const emoji = MONSTER_EMOJI[m.name] || '❓';
      const goldValue = { common: 50, uncommon: 120, rare: 300, legendary: 800 }[m.rarity] || 50;
      const totalGold = goldValue + m.level * 10;
      return `
        <div class="monster-card" style="animation-delay:${i * 0.03}s">
          <div class="monster-sprite-small sprite-${m.type}">${emoji}</div>
          <div class="monster-card-info">
            <h3>${m.nickname || m.name_vn}</h3>
            <div class="subtitle">${m.name} &bull; Lv.${m.level} &bull; ${typeNameVN(m.type)}</div>
            <div class="stats">
              <span class="stat-item stat-hp">HP ${m.hp}</span>
              <span class="stat-item stat-atk">ATK ${m.attack}</span>
              <span class="stat-item stat-def">DEF ${m.defense}</span>
              <span class="stat-item stat-spd">SPD ${m.speed}</span>
            </div>
          </div>
          <div class="monster-card-actions">
            <span class="rarity-badge rarity-${m.rarity}">${rarityNameVN(m.rarity)}</span>
            <button class="sell-btn" style="border-color:rgba(255,217,61,0.3);color:var(--gold)" onclick="event.stopPropagation(); checkAndShowEvolution(${m.id})">🌟 ${t('evolve')}</button>
            <button class="sell-btn" onclick="event.stopPropagation(); openSellMonster(${m.id}, '${m.name_vn.replace(/'/g,"\\'")}', '${m.rarity}', ${m.level}, ${totalGold})">${t('sell')} 🪙${totalGold}</button>
          </div>
        </div>`;
    }).join('');
  } catch (err) { console.error('Inventory error:', err); }
}

async function loadInventoryItems() {
  try {
    const items = await API.getPlayerItems();
    const el = document.getElementById('inventory-items-list');

    if (items.length === 0) {
      el.innerHTML = `<div class="empty-state"><div class="empty-state-icon">🧪</div><div class="empty-state-text">${t('no_items')}<br>${t('buy_at_shop')}</div></div>`;
      return;
    }

    el.innerHTML = items.map((item, i) => {
      const canUse = ['heal_hp', 'boost_atk', 'boost_def', 'boost_spd', 'boost_hp', 'boost_all', 'level_up', 'revive'].includes(item.effect_type);
      return `
        <div class="inv-item-card" style="animation-delay:${i * 0.03}s">
          <div class="inv-item-icon">${item.icon}</div>
          <div class="inv-item-info">
            <h4>${item.name_vn}</h4>
            <p>${item.description}</p>
          </div>
          <span class="inv-item-qty">x${item.quantity}</span>
          ${canUse ? `<div class="inv-item-actions"><button class="inv-use-btn" onclick="openUseItem(${item.id}, '${item.name_vn.replace(/'/g,"\\'")}', '${item.description.replace(/'/g,"\\'")}', '${item.icon}', '${item.effect_type}')">${t('use')}</button></div>` : ''}
        </div>`;
    }).join('');
  } catch (err) { console.error(err); }
}

// ==========================================
// EVOLUTION
// ==========================================
let evoMonsterId = null;
let evoData = null;

async function checkAndShowEvolution(monsterId) {
  try {
    const result = await API.checkEvolution(monsterId);
    if (result.can_evolve) {
      evoMonsterId = monsterId;
      evoData = result;
      showEvolutionModal(result);
    } else if (result.evolve_level) {
      showToast('🌟', `${t('need_level')}${result.evolve_level} ${t('to_evolve')} ${result.evolves_to}`);
    } else {
      showToast('ℹ️', t('cannot_evolve'));
    }
  } catch (err) { showToast('❌', err.message); }
}

function showEvolutionModal(data) {
  const fromEmoji = MONSTER_EMOJI[data.current.name] || '❓';
  const toEmoji = MONSTER_EMOJI[data.evolves_to.name] || '🌟';

  document.getElementById('evo-from-sprite').className = 'evo-sprite sprite-' + (data.evolves_to.type || 'normal');
  document.getElementById('evo-from-sprite').textContent = fromEmoji;
  document.getElementById('evo-from-name').textContent = data.current.name_vn;

  document.getElementById('evo-to-sprite').className = 'evo-sprite sprite-' + data.evolves_to.type;
  document.getElementById('evo-to-sprite').textContent = toEmoji;
  document.getElementById('evo-to-name').textContent = data.evolves_to.name_vn;

  // Show stat changes
  document.getElementById('evo-stats-change').innerHTML = `
    <div class="evo-stat-diff evo-stat-up">❤️ HP +${data.evolves_to.base_hp > 0 ? '↑' : ''}</div>
    <div class="evo-stat-diff evo-stat-up">⚔️ ATK +${data.evolves_to.base_attack > 0 ? '↑' : ''}</div>
    <div class="evo-stat-diff evo-stat-up">🛡️ DEF +${data.evolves_to.base_defense > 0 ? '↑' : ''}</div>
    <div class="evo-stat-diff evo-stat-up">⚡ SPD +${data.evolves_to.base_speed > 0 ? '↑' : ''}</div>
  `;

  document.getElementById('evo-result').textContent = '';
  document.getElementById('evo-btn').style.display = 'flex';
  document.querySelector('.evo-animation').classList.remove('evo-evolving');

  document.getElementById('evolution-modal').style.display = 'flex';
}

async function doEvolve() {
  if (!evoMonsterId) return;
  const btn = document.getElementById('evo-btn');
  btn.style.display = 'none';

  // Play animation
  sfx.play('evolve');
  document.querySelector('.evo-animation').classList.add('evo-evolving');

  await sleep(1800);

  try {
    const result = await API.evolveMonster(evoMonsterId);
    document.getElementById('evo-result').innerHTML = `
      <span style="color:var(--gold);font-size:1.1rem">✨ ${result.evolved_from} ${t('to_evolve')} ${result.evolved_to}!</span><br>
      <span style="font-size:0.8rem;color:var(--text-dim)">HP:${result.stats.hp} ATK:${result.stats.attack} DEF:${result.stats.defense} SPD:${result.stats.speed} | +${result.xp_bonus}XP</span>
    `;
    playerData.experience += result.xp_bonus;
    updateHUD();
    showToast('🌟', `${result.evolved_to}!`);
    showCatchEffect();
  } catch (err) {
    document.getElementById('evo-result').textContent = err.message;
    btn.style.display = 'flex';
  }
}

// ==========================================
// SELL MONSTER
// ==========================================
let sellMonsterId = null;
let sellMonsterGold = 0;

function openSellMonster(id, name, rarity, level, gold) {
  sellMonsterId = id;
  sellMonsterGold = gold;
  document.getElementById('sell-monster-info').innerHTML = `
    <p style="font-size:0.95rem;margin-bottom:0.3rem">${t('confirm_sell')} <b>${name}</b>?</p>
    <p style="font-size:0.8rem;color:var(--text-dim)">Lv.${level} &bull; ${rarityNameVN(rarity)}</p>
    <p style="font-size:1.1rem;font-weight:800;color:var(--gold);margin-top:0.5rem">🪙 +${gold} Gold</p>
  `;
  document.getElementById('sell-modal').style.display = 'flex';
}

async function confirmSell() {
  if (!sellMonsterId) return;
  try {
    const result = await API.sellMonster(sellMonsterId);
    playerData.gold = result.gold;
    updateHUD();
    showToast('🪙', `${t('sell')} ${result.monster_name}! +${result.gold_earned}G`);
    closeModal('sell-modal');
    await loadInventoryMonsters();
  } catch (err) {
    showToast('❌', err.message);
  }
}

// ==========================================
// BATTLE SYSTEM
// ==========================================
async function openBattle() {
  document.getElementById('battle-modal').style.display = 'flex';
  document.getElementById('battle-pick').style.display = 'block';
  document.getElementById('battle-arena').style.display = 'none';

  try {
    const monsters = await API.getInventory();
    const list = document.getElementById('battle-pick-list');

    if (monsters.length === 0) {
      list.innerHTML = `<div class="empty-state"><div class="empty-state-icon">⚔️</div><div class="empty-state-text">${t('no_monsters')}<br>${t('go_catch')}</div></div>`;
      return;
    }

    list.innerHTML = monsters.map((m, i) => {
      const emoji = MONSTER_EMOJI[m.name] || '❓';
      return `
        <div class="monster-card" style="animation-delay:${i * 0.03}s;cursor:pointer" onclick="startBattle(${m.id})">
          <div class="monster-sprite-small sprite-${m.type}">${emoji}</div>
          <div class="monster-card-info">
            <h3>${m.nickname || m.name_vn}</h3>
            <div class="subtitle">${m.name} &bull; Lv.${m.level}</div>
            <div class="stats">
              <span class="stat-item stat-hp">HP ${m.hp}</span>
              <span class="stat-item stat-atk">ATK ${m.attack}</span>
              <span class="stat-item stat-def">DEF ${m.defense}</span>
              <span class="stat-item stat-spd">SPD ${m.speed}</span>
            </div>
          </div>
          <span class="rarity-badge rarity-${m.rarity}">${rarityNameVN(m.rarity)}</span>
        </div>`;
    }).join('');
  } catch (err) {
    console.error('Battle pick error:', err);
  }
}

async function startBattle(playerMonsterId) {
  try {
    showToast('⚔️', t('finding_opponent'));
    battleData = await API.wildBattle(playerMonsterId);
    battleRoundIndex = 0;

    document.getElementById('battle-pick').style.display = 'none';
    document.getElementById('battle-arena').style.display = 'block';

    const pm = battleData.player_monster;
    const opp = battleData.opponent;
    const pmEmoji = MONSTER_EMOJI[pm.name] || '❓';
    const oppEmoji = MONSTER_EMOJI[opp.name] || '❓';

    document.getElementById('battle-player-sprite').className = `battle-sprite sprite-${pm.type}`;
    document.getElementById('battle-player-sprite').textContent = MONSTER_EMOJI[pm.name] || '❓';
    document.getElementById('battle-player-name').textContent = pm.name_vn;
    document.getElementById('battle-player-hp-fill').style.width = '100%';
    document.getElementById('battle-player-hp-text').textContent = `${pm.hp} / ${pm.hp}`;

    document.getElementById('battle-opponent-sprite').className = `battle-sprite sprite-${opp.type}`;
    document.getElementById('battle-opponent-sprite').textContent = MONSTER_EMOJI[opp.name] || '❓';
    document.getElementById('battle-opponent-name').textContent = `${opp.name_vn} (${t('wild')})`;
    document.getElementById('battle-opponent-hp-fill').style.width = '100%';
    document.getElementById('battle-opponent-hp-text').textContent = `${opp.hp} / ${opp.hp}`;

    document.getElementById('battle-log').innerHTML = `
      <div class="battle-log-entry player-turn">⚔️ ${pm.name_vn} vs ${opp.name_vn}! ${t('battle_start')}</div>
    `;

    document.getElementById('battle-result').style.display = 'none';
    document.getElementById('battle-next-btn').style.display = 'block';
    document.getElementById('battle-close-btn').style.display = 'none';
    document.getElementById('battle-actions').style.display = 'block';

    // Reset auto mode
    battleAutoMode = false;
    if (battleAutoInterval) clearInterval(battleAutoInterval);
    document.getElementById('battle-auto-btn')?.classList.remove('auto-active');

    // Show player's moves as skill cards
    if (battleData.player_monster.moves && battleData.player_monster.moves.length > 0) {
      const skillsEl = document.getElementById('battle-skills');
      skillsEl.style.display = 'grid';
      skillsEl.innerHTML = battleData.player_monster.moves.map((m, i) => `
        <div class="skill-card" onclick="selectBattleSkill(${i})">
          <div class="skill-card-name">${m.name_vn}</div>
          <div class="skill-card-info">PWR ${m.power || 0} &bull; PP ${m.pp}</div>
          <span class="skill-card-type type-${m.type}">${typeNameVN(m.type)}</span>
        </div>
      `).join('');
    }

  } catch (err) {
    showToast('❌', err.message);
  }
}

function toggleBattleAuto() {
  battleAutoMode = !battleAutoMode;
  const btn = document.getElementById('battle-auto-btn');
  btn.classList.toggle('auto-active', battleAutoMode);
  sfx.play('click');

  if (battleAutoMode) {
    // Hide skill cards, auto play
    document.getElementById('battle-skills').style.display = 'none';
    document.getElementById('battle-next-btn').textContent = '⏸ PAUSE';
    // Auto play rounds
    battleAutoInterval = setInterval(() => {
      if (!battleData || battleRoundIndex >= battleData.rounds.length) {
        clearInterval(battleAutoInterval);
        return;
      }
      playNextRound();
    }, 800);
  } else {
    if (battleAutoInterval) clearInterval(battleAutoInterval);
    document.getElementById('battle-skills').style.display = 'grid';
    document.getElementById('battle-next-btn').textContent = 'NEXT TURN →';
  }
}

function selectBattleSkill(skillIdx) {
  // Highlight selected skill then play round
  const cards = document.querySelectorAll('.skill-card');
  cards.forEach((c, i) => {
    c.style.borderColor = i === skillIdx ? 'rgba(0,212,255,0.4)' : 'rgba(255,255,255,0.06)';
    c.style.background = i === skillIdx ? 'rgba(0,212,255,0.08)' : 'rgba(255,255,255,0.02)';
  });
  sfx.play('click');
  haptic('light');
  setTimeout(() => playNextRound(), 200);
}

function playNextRound() {
  if (!battleData || battleRoundIndex >= battleData.rounds.length) return;

  const round = battleData.rounds[battleRoundIndex];
  const pm = battleData.player_monster;
  const opp = battleData.opponent;
  const log = document.getElementById('battle-log');

  // Attack animation
  const attackerEl = round.attacker === 'player'
    ? document.getElementById('battle-player-sprite')
    : document.getElementById('battle-opponent-sprite');
  const defenderEl = round.attacker === 'player'
    ? document.getElementById('battle-opponent-sprite')
    : document.getElementById('battle-player-sprite');

  attackerEl.classList.add('attack-anim');
  setTimeout(() => {
    attackerEl.classList.remove('attack-anim');
    defenderEl.classList.add('hit');
    sfx.play('battle_hit');
    haptic('light');
    setTimeout(() => defenderEl.classList.remove('hit'), 300);
  }, 400);

  // Update HP bars
  const playerHpPct = Math.max(0, (round.player_hp / pm.hp) * 100);
  const opponentHpPct = Math.max(0, (round.opponent_hp / opp.hp) * 100);

  document.getElementById('battle-player-hp-fill').style.width = `${playerHpPct}%`;
  document.getElementById('battle-player-hp-text').textContent = `${Math.max(0, round.player_hp)} / ${pm.hp}`;
  document.getElementById('battle-opponent-hp-fill').style.width = `${opponentHpPct}%`;
  document.getElementById('battle-opponent-hp-text').textContent = `${Math.max(0, round.opponent_hp)} / ${opp.hp}`;

  // HP bar color change
  const playerHpBar = document.getElementById('battle-player-hp-fill');
  const oppHpBar = document.getElementById('battle-opponent-hp-fill');
  playerHpBar.style.background = playerHpPct > 50 ? 'linear-gradient(90deg, #48bb78, #68d391)' : playerHpPct > 20 ? 'linear-gradient(90deg, #ecc94b, #ffd93d)' : 'linear-gradient(90deg, #e94560, #fc8181)';
  oppHpBar.style.background = opponentHpPct > 50 ? 'linear-gradient(90deg, #e94560, #fc8181)' : opponentHpPct > 20 ? 'linear-gradient(90deg, #ecc94b, #ffd93d)' : 'linear-gradient(90deg, #48bb78, #68d391)';

  // Log entry
  const isPlayer = round.attacker === 'player';
  const attackerName = isPlayer ? pm.name_vn : opp.name_vn;
  let logHtml = `<div class="battle-log-entry ${isPlayer ? 'player-turn' : 'opponent-turn'}">`;

  if (round.missed) {
    logHtml += `${isPlayer ? '🔵' : '🔴'} <b>${attackerName}</b> → <b>${round.move_name}</b> - <span style="color:var(--text-muted)">${t('miss')}</span>`;
  } else if (round.healed) {
    logHtml += `${isPlayer ? '🔵' : '🔴'} <b>${attackerName}</b> → <b>${round.move_name}</b> - <span style="color:var(--green)">+${round.healed} HP</span>`;
  } else if (round.buffed) {
    logHtml += `${isPlayer ? '🔵' : '🔴'} <b>${attackerName}</b> → <b>${round.move_name}</b> - <span style="color:var(--blue)">DEF ↑</span>`;
  } else {
    logHtml += `${isPlayer ? '🔵' : '🔴'} <b>${attackerName}</b> → <b>${round.move_name || 'ATK'}</b>`;
    logHtml += ` - <span class="log-damage">${round.damage} dmg</span>`;
    if (round.critical) logHtml += ` <span class="log-critical">💥 ${t('critical')}</span>`;
    if (round.type_bonus) logHtml += ` <span class="log-effective">✨ ${t('super_effective')}</span>`;
    if (round.stab) logHtml += ` <span style="color:var(--gold);font-size:0.65rem">STAB</span>`;
    if (round.effect) logHtml += ` <span style="color:#b794f4;font-size:0.65rem">${round.effect}</span>`;
  }
  logHtml += `</div>`;
  log.innerHTML += logHtml;
  log.scrollTop = log.scrollHeight;

  battleRoundIndex++;

  // Check if battle is over
  if (battleRoundIndex >= battleData.rounds.length) {
    const resultEl = document.getElementById('battle-result');
    resultEl.style.display = 'block';
    document.getElementById('battle-actions').style.display = 'none';
    document.getElementById('battle-close-btn').style.display = 'block';

    // Stop auto mode
    if (battleAutoInterval) clearInterval(battleAutoInterval);
    battleAutoMode = false;

    if (battleData.won) {
      let extraMsg = '';
      if (battleData.new_move) {
        if (battleData.new_move.name_vn) extraMsg += `<br>📘 New move: <b>${battleData.new_move.name_vn}</b>!`;
        if (battleData.new_move.can_evolve) extraMsg += `<br>🌟 Can evolve to <b>${battleData.new_move.evolves_to}</b>!`;
      }
      resultEl.className = 'battle-result battle-win';
      resultEl.innerHTML = `🏆 ${t('victory')} +${battleData.xp_gained} XP +${battleData.gold_gained}G${extraMsg}`;
      playerData.experience += battleData.xp_gained;
      playerData.gold = (playerData.gold || 0) + (battleData.gold_gained || 0);
      updateHUD();
      sfx.play('battle_win');
      showToast('🏆', `${t('victory')} +${battleData.xp_gained}XP +${battleData.gold_gained}G`);
      trackQuest('battle');
      setTimeout(checkAchievementsQuietly, 1000);
    } else {
      resultEl.className = 'battle-result battle-lose';
      resultEl.innerHTML = `💀 ${t('defeat')} +${battleData.xp_gained} XP +${battleData.gold_gained}G`;
      playerData.experience += battleData.xp_gained;
      playerData.gold = (playerData.gold || 0) + (battleData.gold_gained || 0);
      updateHUD();
    }
  }
}

// ==========================================
// SHOP
// ==========================================
let shopItems = [];

async function openShop() {
  document.getElementById('shop-modal').style.display = 'flex';
  document.getElementById('shop-gold').textContent = playerData.gold || 0;

  if (shopItems.length === 0) {
    shopItems = await API.getShopItems();
  }
  renderShop(shopItems);
  loadPlayerItems();
}

function filterShop(category, btnEl) {
  document.querySelectorAll('#shop-modal .tab').forEach(t => t.classList.remove('active'));
  btnEl.classList.add('active');
  const filtered = category === 'all' ? shopItems : shopItems.filter(i => i.category === category);
  renderShop(filtered);
}

function renderShop(items) {
  const list = document.getElementById('shop-list');
  list.innerHTML = items.map((item, i) => `
    <div class="shop-item" style="animation-delay:${i * 0.03}s">
      <div class="shop-item-icon">${item.icon}</div>
      <div class="shop-item-info">
        <h4>${item.name_vn}</h4>
        <p>${item.description}</p>
      </div>
      <button class="shop-buy-btn" onclick="buyItem(${item.id})">🪙 ${item.price}</button>
    </div>
  `).join('');
}

async function buyItem(itemId) {
  try {
    const result = await API.buyItem(itemId);
    playerData.gold = result.gold;
    playerData.pokeballs = result.pokeballs;
    updateHUD();
    document.getElementById('shop-gold').textContent = result.gold;
    showToast('🛒', `${t('buy_success')} ${result.item.name_vn}! -${result.total_cost}G`);
    loadPlayerItems();
  } catch (err) {
    showToast('❌', err.message);
  }
}

async function loadPlayerItems() {
  try {
    const items = await API.getPlayerItems();
    const el = document.getElementById('shop-player-items');
    if (items.length === 0) {
      el.innerHTML = `<p style="font-size:0.75rem;color:var(--text-muted);padding:0.5rem">${t('no_items')}</p>`;
      return;
    }
    el.innerHTML = items.map(item => `
      <div class="shop-player-item">
        <span>${item.icon}</span>
        <span>${item.name_vn}</span>
        <span class="item-qty">x${item.quantity}</span>
        ${['heal_hp','boost_atk','boost_def','boost_spd','boost_hp','boost_all','level_up'].includes(item.effect_type)
          ? `<button class="use-item-btn" onclick="openUseItem(${item.id}, '${item.name_vn}', '${item.description}')">${t('use')}</button>`
          : ''}
      </div>
    `).join('');
  } catch (err) { console.error(err); }
}

let useItemId = null;
let useItemEffectType = null;

async function openUseItem(itemId, name, desc, icon, effectType) {
  useItemId = itemId;
  useItemEffectType = effectType;
  document.getElementById('use-item-title').textContent = t('select_monster');
  document.getElementById('use-item-desc').textContent = t('select_monster');

  // Show selected item info
  document.getElementById('use-item-selected').innerHTML = `
    <span class="item-icon">${icon}</span>
    <div class="item-detail">
      <h4>${name}</h4>
      <p>${desc}</p>
    </div>
  `;

  document.getElementById('use-item-modal').style.display = 'flex';

  const monsters = await API.getInventory();
  const list = document.getElementById('use-item-list');
  if (monsters.length === 0) {
    list.innerHTML = `<div class="empty-state"><div class="empty-state-icon">🎒</div><div class="empty-state-text">${t('no_monsters')}</div></div>`;
    return;
  }

  // Highlight what stat will change
  const statHighlight = {
    'heal_hp': 'HP', 'boost_atk': 'ATK', 'boost_def': 'DEF',
    'boost_spd': 'SPD', 'boost_hp': 'HP', 'boost_all': 'ALL',
    'level_up': 'LEVEL', 'revive': 'HP',
  }[effectType] || '';

  list.innerHTML = monsters.map((m, i) => {
    const emoji = MONSTER_EMOJI[m.name] || '❓';
    return `
      <div class="monster-card" style="animation-delay:${i * 0.03}s;cursor:pointer" onclick="useItemOnMonster(${m.id}, '${m.name_vn.replace(/'/g,"\\'")}')">
        <div class="monster-sprite-small sprite-${m.type}">${emoji}</div>
        <div class="monster-card-info">
          <h3>${m.nickname || m.name_vn}</h3>
          <div class="subtitle">${m.name} &bull; Lv.${m.level}</div>
          <div class="stats">
            <span class="stat-item stat-hp ${statHighlight === 'HP' || statHighlight === 'ALL' ? 'style="color:var(--green);font-weight:800"' : ''}">HP ${m.hp}</span>
            <span class="stat-item stat-atk ${statHighlight === 'ATK' || statHighlight === 'ALL' ? 'style="color:var(--primary);font-weight:800"' : ''}">ATK ${m.attack}</span>
            <span class="stat-item stat-def ${statHighlight === 'DEF' || statHighlight === 'ALL' ? 'style="color:var(--blue);font-weight:800"' : ''}">DEF ${m.defense}</span>
            <span class="stat-item stat-spd ${statHighlight === 'SPD' || statHighlight === 'ALL' ? 'style="color:var(--gold);font-weight:800"' : ''}">SPD ${m.speed}</span>
          </div>
        </div>
        <span class="rarity-badge rarity-${m.rarity}">${rarityNameVN(m.rarity)}</span>
      </div>`;
  }).join('');
}

async function useItemOnMonster(monsterId, monsterName) {
  try {
    const result = await API.useItem(useItemId, monsterId);
    showToast('✅', `${monsterName}: ${result.message}`);
    closeModal('use-item-modal');
    // Refresh items in both places
    loadInventoryItems();
    loadPlayerItems();
  } catch (err) {
    showToast('❌', err.message);
  }
}

// ==========================================
// DAILY LOGIN
// ==========================================
async function openDaily() {
  document.getElementById('daily-modal').style.display = 'flex';
  try {
    const status = await API.getDailyStatus();
    renderDailyRewards(status);
  } catch (err) { showToast('❌', err.message); }
}

function renderDailyRewards(status) {
  const streakEl = document.getElementById('daily-streak');
  streakEl.innerHTML = `
    <div class="daily-streak-num">🔥 ${status.streak}</div>
    <div class="daily-streak-label">${t('daily_reward')}</div>
  `;

  const grid = document.getElementById('daily-rewards-grid');
  const dayIcons = ['🎁', '🎁', '🧪', '🎁', '💎', '🪔', '🏆'];
  grid.innerHTML = status.rewards.map((r, i) => {
    const isCurrent = i === (status.streak % 7);
    const isClaimed = status.claimed_today && i < status.streak;
    return `
      <div class="daily-day ${isCurrent ? 'active' : ''} ${isClaimed ? 'claimed' : ''}">
        <div class="daily-day-num">N${r.day}</div>
        <div class="daily-day-icon">${dayIcons[i]}</div>
        <div class="daily-day-gold">🪙${r.gold}</div>
      </div>
    `;
  }).join('');

  const claimArea = document.getElementById('daily-claim-area');
  if (status.claimed_today) {
    claimArea.innerHTML = `<p style="color:var(--green);font-weight:700">✅ ${t('daily_claimed')}</p>`;
  } else {
    claimArea.innerHTML = `<button class="btn btn-primary" onclick="claimDaily()"><span>🎁 ${t('claim_now')}</span></button>`;
  }
}

async function claimDaily() {
  try {
    const result = await API.claimDaily();
    if (result.already_claimed) {
      showToast('ℹ️', result.message);
      return;
    }
    playerData.gold = result.gold;
    playerData.pokeballs = result.pokeballs;
    updateHUD();

    let msg = `+${result.reward.gold}G +${result.reward.pokeballs} Pokeball`;
    if (result.reward.items.length > 0) msg += ` + ${result.reward.items.join(', ')}`;
    showToast('🎁', msg);

    // Refresh display
    const status = await API.getDailyStatus();
    renderDailyRewards(status);
  } catch (err) {
    showToast('❌', err.message);
  }
}

// ==========================================
// GYM LEADER
// ==========================================
let currentGymLeaderId = null;

async function openGymInfo(landmarkId) {
  try {
    const data = await API.getGymInfo(landmarkId);
    if (!data.has_gym) { showToast('ℹ️', t('no_monsters')); return; }

    currentGymLeaderId = data.leader.id;
    const typeEmoji = { fire: '🔥', water: '💧', earth: '🌍', wind: '💨', spirit: '👻' }[data.leader.type_specialty] || '⚡';

    document.getElementById('gym-title').textContent = `🏟️ ${data.leader.badge_name_vn}`;
    document.getElementById('gym-subtitle').textContent = data.leader.title_vn;
    document.getElementById('gym-leader-info').innerHTML = `
      <div class="gym-leader-card">
        <div class="gym-leader-avatar ${data.leader.type_specialty}">${typeEmoji}</div>
        <h3 style="font-size:1rem;font-weight:800">${data.leader.name_vn}</h3>
        <p style="font-size:0.75rem;color:var(--text-dim)">${data.leader.description}</p>
        <div style="margin-top:0.3rem">
          <span class="info-tag type-${data.leader.type_specialty}">${typeNameVN(data.leader.type_specialty)}</span>
          <span class="info-tag" style="background:rgba(255,255,255,0.08);color:var(--text-dim)">Lv.${data.leader.level}</span>
        </div>
      </div>
    `;

    document.getElementById('gym-team').innerHTML = data.monsters.map(m => {
      const emoji = MONSTER_EMOJI[m.name] || '❓';
      return `
        <div class="monster-card">
          <div class="monster-sprite-small sprite-${m.type}">${emoji}</div>
          <div class="monster-card-info">
            <h3>${m.name_vn}</h3>
            <div class="subtitle">Lv.${m.level} &bull; ${typeNameVN(m.type)}</div>
          </div>
          <span class="rarity-badge rarity-${m.rarity}">${rarityNameVN(m.rarity)}</span>
        </div>`;
    }).join('');

    document.getElementById('gym-action').innerHTML = `
      <button class="btn btn-primary" onclick="pickMonsterForGym()">
        <span>⚔️ ${t('challenge_gym')} ${data.leader.name_vn}!</span>
      </button>
      <p style="font-size:0.7rem;color:var(--text-dim);margin-top:0.4rem;text-align:center">
        ${t('claim')}: 🪙${data.leader.reward_gold} +${data.leader.reward_xp}XP + ${data.leader.badge_icon} ${data.leader.badge_name_vn}
      </p>
    `;

    document.getElementById('gym-modal').style.display = 'flex';
  } catch (err) { showToast('❌', err.message); }
}

async function pickMonsterForGym() {
  closeModal('gym-modal');
  document.getElementById('gym-pick-modal').style.display = 'flex';
  const monsters = await API.getInventory();
  const list = document.getElementById('gym-pick-list');

  if (monsters.length === 0) {
    list.innerHTML = `<div class="empty-state"><div class="empty-state-icon">🎒</div><div class="empty-state-text">${t('no_monsters')}</div></div>`;
    return;
  }

  list.innerHTML = monsters.map((m, i) => {
    const emoji = MONSTER_EMOJI[m.name] || '❓';
    const shiny = m.is_shiny ? '<span class="shiny-badge">✨ SHINY</span>' : '';
    return `
      <div class="monster-card" style="cursor:pointer;animation-delay:${i*0.03}s" onclick="startGymBattle(${m.id})">
        <div class="monster-sprite-small sprite-${m.type} ${m.is_shiny ? 'shiny-sprite' : ''}">${emoji}</div>
        <div class="monster-card-info">
          <h3>${m.name_vn} ${shiny}</h3>
          <div class="subtitle">Lv.${m.level} HP:${m.hp} ATK:${m.attack} DEF:${m.defense} SPD:${m.speed}</div>
        </div>
        <span class="rarity-badge rarity-${m.rarity}">${rarityNameVN(m.rarity)}</span>
      </div>`;
  }).join('');
}

async function startGymBattle(playerMonsterId) {
  closeModal('gym-pick-modal');
  showToast('⚔️', t('battle_start'));

  try {
    const result = await API.battleGym(currentGymLeaderId, playerMonsterId);
    const content = document.getElementById('gym-result-content');

    if (result.won) {
      let html = `<div style="font-size:3rem;margin-bottom:0.5rem">${result.badge_earned ? result.badge_icon : '🏆'}</div>`;
      html += `<h2 style="color:var(--green);margin-bottom:0.3rem">${result.badge_earned ? t('victory') : t('victory')}</h2>`;
      if (result.badge_earned) {
        html += `<p style="font-size:1rem;font-weight:800;color:var(--gold);margin-bottom:0.5rem">${result.badge_icon} ${result.badge_name}</p>`;
      }
      html += `<p style="font-size:0.85rem;color:var(--text-dim)">${result.monsters_defeated}/${result.total_monsters} ${t('monsters')}</p>`;
      html += `<p style="font-size:0.9rem;margin-top:0.3rem">🪙 +${result.reward_gold}G &bull; ⭐ +${result.reward_xp}XP</p>`;
      html += `<p style="font-size:0.75rem;color:var(--text-muted);margin-top:0.3rem">${result.total_badges}/8</p>`;

      playerData.gold = (playerData.gold || 0) + result.reward_gold;
      playerData.experience += result.reward_xp;
      updateHUD();

      if (result.badge_earned) showCatchEffect();
      content.innerHTML = html;
    } else {
      content.innerHTML = `
        <div style="font-size:3rem;margin-bottom:0.5rem">💀</div>
        <h2 style="color:var(--primary);margin-bottom:0.3rem">${t('defeat')}</h2>
        <p style="font-size:0.85rem;color:var(--text-dim)">${result.monsters_defeated}/${result.total_monsters} ${t('monsters')}</p>
        <p style="font-size:0.8rem;color:var(--text-muted);margin-top:0.5rem">${t('try_again')}</p>
      `;
    }

    // Update quest
    if (result.won) API.updateQuestProgress('gym', 1).catch(() => {});

    document.getElementById('gym-result-modal').style.display = 'flex';
  } catch (err) { showToast('❌', err.message); }
}

// ==========================================
// QUESTS
// ==========================================
async function openQuests() {
  document.getElementById('quest-modal').style.display = 'flex';

  // Load badges
  try {
    const badges = await API.getMyBadges();
    const allGyms = 8;
    document.getElementById('quest-badges-info').textContent = `${badges.length}/${allGyms}`;

    let badgeHtml = '';
    const badgeIcons = ['🌊','🐲','👑','💨','🏮','🏪','⭐','🏔️'];
    for (let i = 0; i < allGyms; i++) {
      const earned = badges[i];
      badgeHtml += `<div class="quest-badge ${earned ? 'earned' : 'empty'}">${earned ? earned.badge_icon : badgeIcons[i]}</div>`;
    }
    document.getElementById('quest-badges-row').innerHTML = badgeHtml;
  } catch (err) { console.error(err); }

  // Load quests
  try {
    const quests = await API.getActiveQuests();
    const el = document.getElementById('quest-list');

    if (quests.length === 0) {
      el.innerHTML = `<div class="empty-state"><div class="empty-state-icon">📋</div><div class="empty-state-text">${t('no_events')}</div></div>`;
      return;
    }

    el.innerHTML = quests.map((q, i) => {
      const pct = Math.min(100, (q.progress / q.target_value) * 100);
      const isDone = q.completed && !q.claimed;
      const isClaimed = q.claimed;

      return `
        <div class="quest-card ${q.completed ? 'completed' : ''}" style="animation-delay:${i*0.03}s">
          <span class="quest-icon">${q.icon}</span>
          <div class="quest-info">
            <h4>${q.name_vn} ${q.type === 'weekly' ? '(W)' : ''}</h4>
            <div class="quest-desc">${q.description}</div>
            <div class="quest-progress-bar"><div class="quest-progress-fill" style="width:${pct}%"></div></div>
            <div class="quest-progress-text">${q.progress}/${q.target_value}</div>
          </div>
          ${isDone
            ? `<button class="quest-claim-btn" onclick="claimQuestReward(${q.id})">${t('claim')}!</button>`
            : isClaimed
              ? '<span style="font-size:0.7rem;color:var(--green)">✅</span>'
              : `<span class="quest-reward">🪙${q.reward_gold}</span>`
          }
        </div>`;
    }).join('');
  } catch (err) { showToast('❌', err.message); }
}

async function claimQuestReward(questId) {
  try {
    const result = await API.claimQuest(questId);
    playerData.gold = result.gold;
    playerData.pokeballs = result.pokeballs;
    updateHUD();
    showToast('🎁', `${result.quest_name}: +${result.reward_gold}G +${result.reward_xp}XP`);
    openQuests(); // refresh
  } catch (err) { showToast('❌', err.message); }
}

// Auto update quest progress after actions
async function trackQuest(category, amount = 1) {
  try { await API.updateQuestProgress(category, amount); } catch (e) {}
}

// ==========================================
// SPAWN
// ==========================================
async function spawnMonsters() {
  if (!playerLat || !playerLng) return showToast('📍', t('no_location'));
  try {
    showToast('🔍', t('searching'));
    const result = await API.spawnMonsters(playerLat, playerLng);
    showToast('✨', result.message);
    await loadWildMonsters();
  } catch (err) { showToast('❌', err.message); }
}

// ==========================================
// EGGS
// ==========================================
let lastWalkLat = null, lastWalkLng = null;

async function openEggs() {
  document.getElementById('eggs-modal').style.display = 'flex';
  try {
    const eggs = await API.getMyEggs();
    const el = document.getElementById('eggs-list');
    if (eggs.length === 0) {
      el.innerHTML = `<div class="empty-state"><div class="empty-state-icon">🥚</div><div class="empty-state-text">${t('no_eggs')}<br>${t('visit_pokestop_eggs')}</div></div>`;
      return;
    }
    el.innerHTML = eggs.map(e => {
      const pct = Math.min(100, (e.distance_walked / e.distance_required) * 100);
      const walked = (e.distance_walked / 1000).toFixed(1);
      const total = (e.distance_required / 1000).toFixed(0);
      return `
        <div class="egg-card">
          <div class="egg-icon egg-${e.tier}km">🥚</div>
          <div style="flex:1">
            <div style="font-size:0.85rem;font-weight:700">${e.tier}km ${t('eggs')}</div>
            <div style="font-size:0.7rem;color:var(--text-muted)">??? (${e.rarity})</div>
            <div class="egg-progress"><div class="egg-progress-fill" style="width:${pct}%"></div></div>
            <div style="font-size:0.65rem;color:var(--text-dim);margin-top:0.1rem">${walked}/${total} km</div>
          </div>
        </div>`;
    }).join('');
  } catch (err) { showToast('❌', err.message); }
}

// Track walking distance for eggs
function trackWalking(lat, lng) {
  if (lastWalkLat && lastWalkLng) {
    const dist = getDistance(lastWalkLat, lastWalkLng, lat, lng);
    if (dist > 5 && dist < 100) { // between 5m and 100m to avoid GPS jitter
      API.walkEggs(dist).then(result => {
        if (result.hatched && result.hatched.length > 0) {
          for (const h of result.hatched) {
            showToast('🥚', `${t('egg_hatched')} ${h.name_vn} (${h.rarity}) +${h.xp}XP`);
            showCatchEffect();
          }
        }
      }).catch(() => {});
    }
  }
  lastWalkLat = lat;
  lastWalkLng = lng;
}

// ==========================================
// LEADERBOARD
// ==========================================
async function openLeaderboard() {
  document.getElementById('leaderboard-modal').style.display = 'flex';
  document.querySelectorAll('#leaderboard-modal .tab').forEach(t => t.classList.remove('active'));
  document.querySelector('#leaderboard-modal .tab').classList.add('active');
  await loadLeaderboard('level');
}

async function loadLeaderboard(category, btnEl) {
  if (btnEl) {
    document.querySelectorAll('#leaderboard-modal .tab').forEach(t => t.classList.remove('active'));
    btnEl.classList.add('active');
  }
  try {
    const data = await API.getLeaderboard(category);
    const el = document.getElementById('leaderboard-list');
    const valKey = { level: 'level', catches: 'total_catches', battles: 'total_battles_won', gold: 'gold' }[category];
    const medals = ['🥇', '🥈', '🥉'];

    el.innerHTML = data.map((p, i) => `
      <div class="lb-row ${i < 3 ? 'top-' + (i+1) : ''}">
        <span class="lb-rank">${medals[i] || p.rank}</span>
        <span class="lb-name">${p.username}</span>
        <span class="lb-value">${p[valKey]}</span>
      </div>
    `).join('');
  } catch (err) { showToast('❌', err.message); }
}

// ==========================================
// EVENTS
// ==========================================
async function openEvents() {
  document.getElementById('events-modal').style.display = 'flex';
  try {
    const events = await API.getAllEvents();
    const el = document.getElementById('events-list');
    if (events.length === 0) {
      el.innerHTML = `<div class="empty-state"><div class="empty-state-icon">🎪</div><div class="empty-state-text">${t('no_events')}</div></div>`;
      return;
    }

    el.innerHTML = events.map(e => {
      const start = new Date(e.start_date).toLocaleDateString('vi-VN');
      const end = new Date(e.end_date).toLocaleDateString('vi-VN');
      const statusClass = `event-${e.status}`;
      const statusLabels = { active: '🟢 Active', upcoming: '🔵 Upcoming', ended: '⚫ Ended' };
      const statusLabel = statusLabels[e.status] || e.status;

      return `
        <div class="event-card ${statusClass}">
          <div class="event-header">
            <span style="font-size:1.3rem">${e.icon}</span>
            <h4>${e.name_vn}</h4>
          </div>
          <p class="event-desc">${e.description}</p>
          <p class="event-dates">${statusLabel} &bull; ${start} - ${end}</p>
          <div class="event-boosts">
            ${e.xp_multiplier > 1 ? `<span class="info-tag" style="background:rgba(72,187,120,0.2);color:#68d391">XP x${e.xp_multiplier}</span>` : ''}
            ${e.gold_multiplier > 1 ? `<span class="info-tag" style="background:rgba(255,217,61,0.2);color:#ffd93d">Gold x${e.gold_multiplier}</span>` : ''}
            ${e.spawn_boost_multiplier > 1 ? `<span class="info-tag" style="background:rgba(66,153,225,0.2);color:#63b3ed">Spawn x${e.spawn_boost_multiplier}</span>` : ''}
          </div>
        </div>`;
    }).join('');
  } catch (err) { showToast('❌', err.message); }
}

// ==========================================
// FRIENDS & TRADE (with online status + map)
// ==========================================
let friendMarkers = [];
let heartbeatInterval = null;

async function openFriends() {
  document.getElementById('friends-modal').style.display = 'flex';
  sfx.play('menu_open');

  try {
    const codeData = await API.getMyFriendCode();
    document.getElementById('friends-code').innerHTML = `
      <div class="share-section">
        <p style="font-size:0.7rem;color:rgba(255,255,255,0.4)">${t('friends')}</p>
        <div class="share-code">${codeData.friend_code}</div>
        <p style="font-size:0.65rem;color:rgba(255,255,255,0.3)">Username: ${codeData.username}</p>
        <div class="share-btns">
          <button class="share-btn" onclick="copyFriendCode('${codeData.friend_code}')">📋 Copy</button>
          <button class="share-btn" onclick="shareFriendLink('${codeData.share_link}')">📤 Share</button>
        </div>
      </div>
    `;

    // Add friend input - support both code and username
    document.getElementById('add-friend-input').placeholder = t('add_friend_hint');

    await loadFriendsList();
    await loadPendingTrades();
  } catch (err) { showToast('❌', err.message); }
}

async function loadFriendsList() {
  const friends = await API.getFriendsList();
  const fl = document.getElementById('friends-list');

  if (friends.length === 0) {
    fl.innerHTML = `<p style="font-size:0.75rem;color:rgba(255,255,255,0.3);text-align:center;padding:1rem">${t('no_friends')} ${t('add_friend_hint')}</p>`;
    return;
  }

  fl.innerHTML = friends.map(f => {
    const onlineClass = f.is_online ? 'friend-online' : 'friend-offline';
    const lastSeen = f.is_online ? 'Online' : timeAgo(f.last_seen);
    const hasLocation = f.lat && f.lng;

    return `
      <div class="friend-row">
        <span class="${onlineClass}"></span>
        <div class="friend-info">
          <div class="friend-name">${f.username}</div>
          <div class="friend-meta">Lv.${f.level} &bull; ${lastSeen} ${hasLocation ? '📍' : ''}</div>
        </div>
        <div class="friend-actions">
          ${hasLocation ? `<button class="friend-action-btn" onclick="flyToFriend(${f.lat}, ${f.lng}, '${f.username}')">🗺️</button>` : ''}
          <button class="friend-action-btn" onclick="removeFriend(${f.id}, '${f.username}')">✕</button>
        </div>
      </div>`;
  }).join('');

  // Update friend markers on map
  updateFriendMarkers(friends);
}

async function loadPendingTrades() {
  const trades = await API.getPendingTrades();
  const tl = document.getElementById('trades-list');
  if (trades.length === 0) {
    tl.innerHTML = `<p style="font-size:0.7rem;color:rgba(255,255,255,0.3);text-align:center">-</p>`;
  } else {
    tl.innerHTML = trades.map(tr => `
      <div class="quest-card">
        <span class="quest-icon">🔄</span>
        <div class="quest-info">
          <h4>${tr.from_username}</h4>
          <div class="quest-desc">${tr.from_monster} ↔ ${tr.to_monster}</div>
        </div>
        <button class="quest-claim-btn" onclick="acceptTrade(${tr.id})">OK</button>
      </div>
    `).join('');
  }
}

async function addFriend() {
  const input = document.getElementById('add-friend-input').value.trim();
  if (!input) return;

  try {
    let result;
    // If looks like a code (8 chars, uppercase), use code; else use username
    if (/^[A-Z0-9]{8}$/.test(input.toUpperCase())) {
      result = await API.addFriend(input);
    } else {
      result = await API.addFriendByUsername(input);
    }
    sfx.play('catch');
    haptic('success');
    showToast('🤝', `${t('friend_added')} ${result.friend}!`);
    document.getElementById('add-friend-input').value = '';
    await loadFriendsList();
  } catch (err) { showToast('❌', err.message); }
}

async function removeFriend(friendId, name) {
  if (!confirm(`${name}?`)) return;
  try {
    await API.removeFriend(friendId);
    showToast('👋', `${name}`);
    await loadFriendsList();
  } catch (err) { showToast('❌', err.message); }
}

function flyToFriend(lat, lng, name) {
  closeModal('friends-modal');
  map.setView([lat, lng], 16, { animate: true });
  showToast('📍', `${name}`);
}

function copyFriendCode(code) {
  navigator.clipboard?.writeText(code);
  showToast('📋', t('copied'));
  haptic('light');
}

function shareFriendLink(link) {
  if (isTMA && window.Telegram.WebApp.openTelegramLink) {
    window.Telegram.WebApp.openTelegramLink(`https://t.me/share/url?url=${encodeURIComponent(link)}&text=${encodeURIComponent('Pokemon VN GO! 🐉')}`);
  } else if (navigator.share) {
    navigator.share({ title: 'Pokemon VN GO', text: 'Pokemon VN GO! 🐉', url: link });
  } else {
    navigator.clipboard?.writeText(link);
    showToast('📤', t('copied'));
  }
  haptic('light');
}

// Show online friends on map
function updateFriendMarkers(friends) {
  // Remove old markers
  friendMarkers.forEach(m => map.removeLayer(m));
  friendMarkers = [];

  friends.filter(f => f.lat && f.lng && f.is_online).forEach(f => {
    const icon = L.divIcon({
      className: 'marker-friend',
      html: `<div class="friend-marker-dot"></div><div class="friend-marker-name">${f.username}</div>`,
      iconSize: [16, 16],
      iconAnchor: [8, 8],
    });

    const marker = L.marker([f.lat, f.lng], { icon }).addTo(map);
    marker.bindPopup(`<b>${f.username}</b><br>Lv.${f.level}`);
    friendMarkers.push(marker);
  });
}

// Heartbeat: update online status + location every 15s
function startHeartbeat() {
  if (heartbeatInterval) return;
  heartbeatInterval = setInterval(() => {
    if (playerLat && playerLng) {
      API.heartbeat(playerLat, playerLng).catch(() => {});
    }
  }, 15000);

  // Initial heartbeat
  if (playerLat && playerLng) API.heartbeat(playerLat, playerLng).catch(() => {});

  // Go offline when page unloads
  window.addEventListener('beforeunload', () => { API.goOffline().catch(() => {}); });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) API.goOffline().catch(() => {});
    else if (playerLat && playerLng) API.heartbeat(playerLat, playerLng).catch(() => {});
  });
}

// Refresh friend markers periodically
function startFriendMapRefresh() {
  setInterval(async () => {
    try {
      const friends = await API.getFriendsList();
      updateFriendMarkers(friends);
    } catch (e) {}
  }, 30000);
}

function timeAgo(dateStr) {
  if (!dateStr) return '';
  const seconds = Math.floor((Date.now() - new Date(dateStr)) / 1000);
  if (seconds < 60) return '< 1m';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h`;
  return `${Math.floor(seconds / 86400)}d`;
}

async function acceptTrade(tradeId) {
  try {
    const result = await API.acceptTrade(tradeId);
    sfx.play('catch');
    showToast('🔄', result.message);
    await loadPendingTrades();
  } catch (err) { showToast('❌', err.message); }
}

// ==========================================
// BREEDING
// ==========================================
let breedPick1 = null, breedPick2 = null;

async function openBreeding() {
  document.getElementById('breeding-modal').style.display = 'flex';
  breedPick1 = null;
  breedPick2 = null;

  // Check active breeding
  try {
    const status = await API.getBreedingStatus();
    const statusEl = document.getElementById('breeding-status');
    const pickEl = document.getElementById('breeding-pick');

    if (status.active) {
      pickEl.style.display = 'none';
      if (status.ready) {
        statusEl.innerHTML = `
          <div class="breeding-timer">
            <div style="font-size:2rem;margin-bottom:0.3rem">🥚</div>
            <p style="font-weight:700;color:var(--green)">${t('egg_hatched')}</p>
            <p style="font-size:0.8rem;color:var(--text-dim)">${status.parent1_name} + ${status.parent2_name}</p>
            <button class="btn btn-primary" onclick="collectBreed(${status.id})" style="margin-top:0.8rem"><span>🥚 ${t('claim')}!</span></button>
          </div>`;
      } else {
        const hrs = Math.floor(status.seconds_remaining / 3600);
        const mins = Math.floor((status.seconds_remaining % 3600) / 60);
        statusEl.innerHTML = `
          <div class="breeding-timer">
            <div style="font-size:2rem;margin-bottom:0.3rem">🥚</div>
            <div class="breeding-timer-num">${hrs}h ${mins}m</div>
            <p style="font-size:0.8rem;color:var(--text-dim)">${status.parent1_name} + ${status.parent2_name}</p>
            <p style="font-size:0.7rem;color:var(--text-muted);margin-top:0.3rem">${t('loading')}</p>
          </div>`;
      }
    } else {
      statusEl.innerHTML = '';
      pickEl.style.display = 'block';
      await loadBreedingList();
    }
  } catch (err) { showToast('❌', err.message); }
}

async function loadBreedingList() {
  const monsters = await API.getInventory();
  const list = document.getElementById('breeding-list');

  list.innerHTML = monsters.map((m, i) => {
    const emoji = MONSTER_EMOJI[m.name] || '❓';
    const selected = (breedPick1 === m.id || breedPick2 === m.id);
    return `
      <div class="monster-card ${selected ? 'completed' : ''}" style="cursor:pointer;animation-delay:${i*0.03}s"
           onclick="selectBreedMon(${m.id}, '${m.name_vn.replace(/'/g,"\\'")}', '${m.type}', '${emoji.replace(/'/g,"\\'")}')">
        <div class="monster-sprite-small sprite-${m.type}">${emoji}</div>
        <div class="monster-card-info">
          <h3>${m.name_vn} ${selected ? '✅' : ''}</h3>
          <div class="subtitle">Lv.${m.level} &bull; ${typeNameVN(m.type)}</div>
        </div>
        <span class="rarity-badge rarity-${m.rarity}">${rarityNameVN(m.rarity)}</span>
      </div>`;
  }).join('');
}

function selectBreedMon(id, name, type, emoji) {
  if (breedPick1 === id) { breedPick1 = null; }
  else if (breedPick2 === id) { breedPick2 = null; }
  else if (!breedPick1) { breedPick1 = id; }
  else if (!breedPick2) { breedPick2 = id; }
  else { breedPick1 = id; breedPick2 = null; }

  const btn = document.getElementById('breeding-start-btn');
  btn.style.display = (breedPick1 && breedPick2) ? 'flex' : 'none';
  loadBreedingList();
}

async function startBreed() {
  if (!breedPick1 || !breedPick2) return;
  try {
    const result = await API.startBreeding(breedPick1, breedPick2);
    showToast('🧬', result.message);
    openBreeding();
  } catch (err) { showToast('❌', err.message); }
}

async function collectBreed(id) {
  try {
    const result = await API.collectBreeding(id);
    const shiny = result.monster.is_shiny ? ' ✨SHINY!' : '';
    showToast('🥚', `${result.monster.name_vn}!${shiny}`);
    showCatchEffect();
    openBreeding();
  } catch (err) { showToast('❌', err.message); }
}

// ==========================================
// SPIN WHEEL (Canvas-based)
// ==========================================
let spinCanvas = null;
let spinAngle = 0;
let spinAnimating = false;

const SPIN_PRIZES = [
  { label: '50G', icon: '🪙', color: '#1a1a4a', border: '#ffd60a' },
  { label: '100G', icon: '🪙', color: '#0a1a3a', border: '#00d4ff' },
  { label: '300G', icon: '💰', color: '#1a1a4a', border: '#ffd60a' },
  { label: '1000G!', icon: '💎', color: '#1a0a2a', border: '#bf5af2' },
  { label: '5 Ball', icon: '🔴', color: '#0a1a3a', border: '#ff2d55' },
  { label: '15 Ball', icon: '🔴', color: '#1a1a4a', border: '#ff2d55' },
  { label: 'Keo', icon: '🍬', color: '#0a1a3a', border: '#00ff88' },
  { label: 'Da CauVong', icon: '🌈', color: '#1a0a2a', border: '#bf5af2' },
  { label: '200 XP', icon: '⭐', color: '#1a1a4a', border: '#00d4ff' },
  { label: 'Pokemon!', icon: '🎁', color: '#1a0a1a', border: '#ffd60a' },
];

function drawWheel(angle = 0) {
  if (!spinCanvas) return;
  const ctx = spinCanvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  const w = spinCanvas.width / dpr;
  const h = spinCanvas.height / dpr;
  const cx = w / 2, cy = h / 2;
  const r = Math.min(cx, cy) - 8;
  const segments = SPIN_PRIZES.length;
  const segAngle = (Math.PI * 2) / segments;

  ctx.clearRect(0, 0, w, h);

  // Outer glow ring
  ctx.beginPath();
  ctx.arc(cx, cy, r + 6, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(0,212,255,0.3)';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Segments
  for (let i = 0; i < segments; i++) {
    const startA = angle + segAngle * i - Math.PI / 2;
    const endA = startA + segAngle;

    // Segment fill
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, startA, endA);
    ctx.closePath();
    ctx.fillStyle = SPIN_PRIZES[i].color;
    ctx.fill();

    // Segment border
    ctx.strokeStyle = SPIN_PRIZES[i].border;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Inner glow line
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(startA) * r, cy + Math.sin(startA) * r);
    ctx.strokeStyle = `${SPIN_PRIZES[i].border}44`;
    ctx.lineWidth = 1;
    ctx.stroke();

    // Text + icon
    const midA = startA + segAngle / 2;
    const textR = r * 0.65;
    const tx = cx + Math.cos(midA) * textR;
    const ty = cy + Math.sin(midA) * textR;

    ctx.save();
    ctx.translate(tx, ty);
    ctx.rotate(midA + Math.PI / 2);
    ctx.font = '22px serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(SPIN_PRIZES[i].icon, 0, -8);
    ctx.font = 'bold 10px "Be Vietnam Pro", sans-serif';
    ctx.fillStyle = '#fff';
    ctx.shadowColor = 'rgba(0,0,0,0.8)';
    ctx.shadowBlur = 4;
    ctx.fillText(SPIN_PRIZES[i].label, 0, 10);
    ctx.shadowBlur = 0;
    ctx.restore();
  }

  // Center circle
  const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, 22);
  grad.addColorStop(0, '#1a1a4a');
  grad.addColorStop(1, '#0a0a2a');
  ctx.beginPath();
  ctx.arc(cx, cy, 22, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = '#00d4ff';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Center text
  ctx.font = 'bold 11px "Be Vietnam Pro", sans-serif';
  ctx.fillStyle = '#00d4ff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(0,212,255,0.5)';
  ctx.shadowBlur = 6;
  ctx.fillText('SPIN', cx, cy);
  ctx.shadowBlur = 0;

  // Outer dots (decorative lights)
  for (let i = 0; i < 24; i++) {
    const dotA = (Math.PI * 2 / 24) * i + Date.now() * 0.001;
    const dx = cx + Math.cos(dotA) * (r + 4);
    const dy = cy + Math.sin(dotA) * (r + 4);
    ctx.beginPath();
    ctx.arc(dx, dy, 2, 0, Math.PI * 2);
    ctx.fillStyle = i % 2 === 0 ? '#ffd60a' : '#00d4ff';
    ctx.globalAlpha = 0.5 + Math.sin(Date.now() * 0.003 + i) * 0.5;
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}

function openSpinWheel() {
  let modal = document.getElementById('spin-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'spin-modal';
    modal.className = 'modal';
    modal.onclick = (e) => { if (e.target === modal) modal.style.display = 'none'; };
    modal.innerHTML = `<div class="modal-content" style="max-width:340px;text-align:center">
      <div class="modal-header"><h2>🎰 ${t('spin').toUpperCase()}</h2><button onclick="closeModal('spin-modal')" class="btn-close">✕</button></div>
      <div style="position:relative;display:inline-block">
        <div class="spin-pointer-new">▼</div>
        <canvas id="spin-canvas" width="280" height="280" style="border-radius:50%"></canvas>
      </div>
      <div style="margin-top:0.8rem">
        <button class="btn btn-primary" id="spin-btn" onclick="doSpin()" style="font-size:0.9rem">
          <span>🎰 SPIN!</span>
        </button>
        <p style="font-size:0.6rem;color:rgba(255,255,255,0.3);margin-top:0.3rem">${t('free')} 1/day &bull; 200G</p>
      </div>
      <div id="spin-result" style="margin-top:0.5rem;font-weight:800;min-height:2rem;font-size:1.1rem"></div>
    </div>`;
    document.getElementById('modal-container').appendChild(modal);
  }
  modal.style.display = 'flex';
  document.getElementById('spin-result').textContent = '';
  spinCanvas = document.getElementById('spin-canvas');

  // Fix retina blur: scale canvas by devicePixelRatio
  const dpr = window.devicePixelRatio || 1;
  const size = 280;
  spinCanvas.width = size * dpr;
  spinCanvas.height = size * dpr;
  spinCanvas.style.width = size + 'px';
  spinCanvas.style.height = size + 'px';
  spinCanvas.getContext('2d').scale(dpr, dpr);

  spinAngle = 0;
  drawWheel(0);

  // Animate idle lights
  if (!spinAnimating) {
    const idleAnim = () => {
      if (!spinAnimating && spinCanvas && modal.style.display !== 'none') {
        drawWheel(spinAngle);
      }
      requestAnimationFrame(idleAnim);
    };
    requestAnimationFrame(idleAnim);
  }
  sfx.play('menu_open');
}

async function doSpin() {
  if (spinAnimating) return;
  const btn = document.getElementById('spin-btn');
  btn.disabled = true;
  spinAnimating = true;

  sfx.play('pokeball_throw');
  haptic('impact');

  try {
    const result = await API.spin();
    playerData.gold = result.gold;
    playerData.pokeballs = result.pokeballs;
    updateHUD();

    // Spin animation
    const segments = SPIN_PRIZES.length;
    const segAngle = (Math.PI * 2) / segments;
    const targetAngle = Math.PI * 2 * 8 + (Math.PI * 2 - result.prize_index * segAngle - segAngle / 2);

    const startTime = Date.now();
    const duration = 5000;

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Easing: decelerate
      const eased = 1 - Math.pow(1 - progress, 4);
      spinAngle = eased * targetAngle;
      drawWheel(spinAngle);

      // Tick sound during spin
      if (progress < 0.9 && elapsed % 150 < 20) sfx.play('click');

      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        // Done!
        spinAnimating = false;
        sfx.play('catch');
        haptic('success');

        const prize = result.prize;
        const resultEl = document.getElementById('spin-result');
        resultEl.innerHTML = `<span style="font-size:1.8rem">${prize.icon}</span><br><span style="color:${prize.type === 'monster' ? '#ffd60a' : '#00ff88'}">${prize.label}</span>${result.was_free ? '<br><span style="font-size:0.65rem;color:rgba(255,255,255,0.4)">FREE!</span>' : ''}`;
        showCatchEffect();
        btn.disabled = false;
      }
    };
    requestAnimationFrame(animate);

  } catch (err) {
    spinAnimating = false;
    showToast('❌', err.message);
    btn.disabled = false;
  }
}

// ==========================================
// MYSTERY BOX
// ==========================================
async function openMysteryBoxUI() {
  let modal = document.getElementById('box-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'box-modal';
    modal.className = 'modal';
    modal.onclick = (e) => { if (e.target === modal) modal.style.display = 'none'; };
    modal.innerHTML = `<div class="modal-content" style="max-width:360px">
      <div class="modal-header"><h2>📦 ${t('box').toUpperCase()}</h2><button onclick="closeModal('box-modal')" class="btn-close">✕</button></div>
      <div class="mystery-box-container">
        <p style="font-size:0.8rem;color:var(--text-dim);margin-bottom:0.5rem">${t('box')}</p>
        <div class="mystery-box" id="mystery-box" onclick="openBox()">
          <div class="box-lid" id="box-lid"></div>
          <div class="box-body">❓</div>
        </div>
        <div class="box-rewards" id="box-rewards"></div>
        <div id="box-result" style="margin-top:0.5rem;font-size:0.8rem;color:var(--text-dim)"></div>
        <button class="btn btn-primary" id="box-btn" style="margin-top:0.8rem" onclick="openBox()"><span>📦 ${t('box')}! (${t('free')} / 500G)</span></button>
      </div>
    </div>`;
    document.getElementById('modal-container').appendChild(modal);
  }
  modal.style.display = 'flex';
  // Reset box
  document.getElementById('mystery-box').classList.remove('opening');
  document.getElementById('box-rewards').innerHTML = '';
  document.getElementById('box-result').textContent = '';
  document.getElementById('box-btn').disabled = false;
  sfx.play('menu_open');
}

async function openBox() {
  const btn = document.getElementById('box-btn');
  if (btn.disabled) return;
  btn.disabled = true;

  const box = document.getElementById('mystery-box');
  box.classList.add('opening');
  sfx.play('pokeball_throw');

  await sleep(600);

  try {
    const result = await API.openMysteryBox();
    playerData.gold = result.gold;
    playerData.pokeballs = result.pokeballs;
    updateHUD();

    const rewardsEl = document.getElementById('box-rewards');
    rewardsEl.innerHTML = result.rewards.map(r => {
      const isSpecial = r.type === 'monster' || r.rarity === 'legendary';
      return `<div class="box-reward-card ${isSpecial ? 'legendary' : ''}">
        <div class="box-reward-icon">${r.icon}</div>
        <div class="box-reward-label">${r.label}</div>
      </div>`;
    }).join('');

    // Reveal cards one by one
    const cards = rewardsEl.querySelectorAll('.box-reward-card');
    for (let i = 0; i < cards.length; i++) {
      await sleep(500);
      cards[i].classList.add('revealed');
      sfx.play('click');
    }

    await sleep(300);
    sfx.play('catch');
    showCatchEffect();

    document.getElementById('box-result').textContent = result.was_free ? t('free') : '-500G';

    // Reset for next open
    setTimeout(() => {
      box.classList.remove('opening');
      btn.disabled = false;
    }, 1000);

  } catch (err) {
    showToast('❌', err.message);
    box.classList.remove('opening');
    btn.disabled = false;
  }
}

// ==========================================
// COLLECTION BOOK
// ==========================================
let collectionData = null;

async function openCollection() {
  let modal = document.getElementById('collection-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'collection-modal';
    modal.className = 'modal';
    modal.onclick = (e) => { if (e.target === modal) modal.style.display = 'none'; };
    modal.innerHTML = `<div class="modal-content modal-large">
      <div class="modal-header"><h2>📚 ${t('collection').toUpperCase()}</h2><button onclick="closeModal('collection-modal')" class="btn-close">✕</button></div>
      <div id="collection-progress-area"></div>
      <div class="modal-tabs" id="collection-tabs">
        <button class="tab active" onclick="filterCollection('all',this)">All</button>
        <button class="tab" onclick="filterCollection('fire',this)">🔥</button>
        <button class="tab" onclick="filterCollection('water',this)">💧</button>
        <button class="tab" onclick="filterCollection('earth',this)">🌍</button>
        <button class="tab" onclick="filterCollection('wind',this)">💨</button>
        <button class="tab" onclick="filterCollection('spirit',this)">👻</button>
      </div>
      <div id="collection-content"></div>
    </div>`;
    document.getElementById('modal-container').appendChild(modal);
  }
  modal.style.display = 'flex';
  sfx.play('menu_open');

  try {
    collectionData = await API.getCollection();
    renderCollectionProgress();
    renderCollection(collectionData.monsters);
  } catch (err) { showToast('❌', err.message); }
}

function renderCollectionProgress() {
  if (!collectionData) return;
  const d = collectionData;
  const el = document.getElementById('collection-progress-area');

  // Count by rarity
  const byRarity = { common: { t: 0, c: 0 }, uncommon: { t: 0, c: 0 }, rare: { t: 0, c: 0 }, legendary: { t: 0, c: 0 } };
  d.monsters.forEach(m => {
    if (byRarity[m.rarity]) {
      byRarity[m.rarity].t++;
      if (m.caught) byRarity[m.rarity].c++;
    }
  });

  el.innerHTML = `
    <div class="col-progress-card">
      <div class="col-progress-ring">
        <svg width="80" height="80" viewBox="0 0 80 80">
          <circle cx="40" cy="40" r="34" fill="none" stroke="rgba(255,255,255,0.05)" stroke-width="6"/>
          <circle cx="40" cy="40" r="34" fill="none" stroke="url(#colGrad)" stroke-width="6"
            stroke-dasharray="${2 * Math.PI * 34}" stroke-dashoffset="${2 * Math.PI * 34 * (1 - d.percent / 100)}"
            stroke-linecap="round" transform="rotate(-90 40 40)" style="transition:stroke-dashoffset 1s ease"/>
          <defs><linearGradient id="colGrad"><stop offset="0%" stop-color="#00d4ff"/><stop offset="100%" stop-color="#00ff88"/></linearGradient></defs>
        </svg>
        <div class="col-progress-text">${d.percent}<span style="font-size:0.6rem">%</span></div>
      </div>
      <div class="col-progress-info">
        <div style="font-size:1rem;font-weight:900">${d.caught}<span style="font-size:0.7rem;color:rgba(255,255,255,0.3)">/${d.total}</span></div>
        <div class="col-rarity-bars">
          <div class="col-rarity-row"><span class="col-r-dot" style="background:#8899aa"></span><span class="col-r-label">Common</span><span class="col-r-val">${byRarity.common.c}/${byRarity.common.t}</span></div>
          <div class="col-rarity-row"><span class="col-r-dot" style="background:#00ff88"></span><span class="col-r-label">Uncommon</span><span class="col-r-val">${byRarity.uncommon.c}/${byRarity.uncommon.t}</span></div>
          <div class="col-rarity-row"><span class="col-r-dot" style="background:#00d4ff"></span><span class="col-r-label">Rare</span><span class="col-r-val">${byRarity.rare.c}/${byRarity.rare.t}</span></div>
          <div class="col-rarity-row"><span class="col-r-dot" style="background:#ffd60a"></span><span class="col-r-label">Legendary</span><span class="col-r-val">${byRarity.legendary.c}/${byRarity.legendary.t}</span></div>
        </div>
      </div>
    </div>
  `;
}

function filterCollection(type, btn) {
  if (btn) {
    document.querySelectorAll('#collection-tabs .tab').forEach(t => t.classList.remove('active'));
    btn.classList.add('active');
  }
  if (!collectionData) return;
  const filtered = type === 'all' ? collectionData.monsters : collectionData.monsters.filter(m => m.type === type);
  renderCollection(filtered);
}

function renderCollection(monsters) {
  const el = document.getElementById('collection-content');
  el.innerHTML = `<div class="col-grid">
    ${monsters.map((m, i) => {
      const emoji = MONSTER_EMOJI[m.name] || '❓';
      const caught = m.caught;
      const rarityBorder = {
        legendary: 'col-slot-legendary',
        rare: 'col-slot-rare',
        uncommon: 'col-slot-uncommon',
        common: '',
      }[m.rarity] || '';

      return `<div class="col-slot ${caught ? 'col-caught' : 'col-uncaught'} ${rarityBorder}" style="animation-delay:${i * 0.02}s">
        <div class="col-slot-emoji">${caught ? emoji : '❓'}</div>
        <div class="col-slot-name">${caught ? m.name_vn : '???'}</div>
        ${caught ? `<div class="col-slot-badge">x${m.times_caught}</div>` : ''}
        ${caught ? `<div class="col-slot-type type-dot-${m.type}"></div>` : ''}
      </div>`;
    }).join('')}
  </div>`;
}

// ==========================================
// QUIZ
// ==========================================
let currentQuiz = null;

async function openQuiz() {
  let modal = document.getElementById('quiz-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'quiz-modal';
    modal.className = 'modal';
    modal.onclick = (e) => { if (e.target === modal) modal.style.display = 'none'; };
    modal.innerHTML = `<div class="modal-content" style="max-width:380px">
      <div class="modal-header"><h2>🧠 ${t('quiz')}</h2><button onclick="closeModal('quiz-modal')" class="btn-close">✕</button></div>
      <div class="quiz-container" id="quiz-content"></div>
    </div>`;
    document.getElementById('modal-container').appendChild(modal);
  }
  modal.style.display = 'flex';
  sfx.play('menu_open');
  loadNextQuiz();
}

async function loadNextQuiz() {
  try {
    currentQuiz = await API.getQuiz();
    const el = document.getElementById('quiz-content');
    const catIcons = { history: '📜', geography: '🗺️', culture: '🎭', pokemon: '🐉' };

    el.innerHTML = `
      <div class="quiz-streak-display">🔥 Streak: <span id="quiz-streak-num">0</span></div>
      <div class="quiz-category">${catIcons[currentQuiz.category] || '❓'} ${currentQuiz.category.toUpperCase()} &bull; ${currentQuiz.difficulty}</div>
      <div class="quiz-question">${currentQuiz.question}</div>
      <div class="quiz-answers">
        ${['a','b','c','d'].map(key => `
          <button class="quiz-answer" id="quiz-${key}" onclick="answerQuiz('${key}')">
            <span class="quiz-answer-label">${key.toUpperCase()}</span>
            <span>${currentQuiz.answers[key]}</span>
          </button>
        `).join('')}
      </div>
      <div class="quiz-result" id="quiz-result"></div>
    `;
  } catch (err) { showToast('❌', err.message); }
}

async function answerQuiz(answer) {
  if (!currentQuiz) return;
  // Disable all buttons
  document.querySelectorAll('.quiz-answer').forEach(b => b.disabled = true);

  try {
    const result = await API.answerQuiz(currentQuiz.id, answer);
    const resultEl = document.getElementById('quiz-result');

    if (result.correct) {
      document.getElementById(`quiz-${answer}`).classList.add('correct');
      sfx.play('catch');
      resultEl.innerHTML = `<span style="color:var(--green)">✅ +${result.gold_earned}G</span>`;
      playerData.gold = result.gold;
      updateHUD();
      document.getElementById('quiz-streak-num').textContent = result.streak;
    } else {
      document.getElementById(`quiz-${answer}`).classList.add('wrong');
      document.getElementById(`quiz-${result.correct_answer}`).classList.add('correct');
      sfx.play('escape');
      resultEl.innerHTML = `<span style="color:var(--primary)">❌ ${result.correct_answer.toUpperCase()}</span>`;
      document.getElementById('quiz-streak-num').textContent = '0';
    }

    // Next question after delay
    setTimeout(() => loadNextQuiz(), 2000);
  } catch (err) { showToast('❌', err.message); }
}

// ==========================================
// ACHIEVEMENTS
// ==========================================
async function openAchievements() {
  // Create modal if not exists
  let modal = document.getElementById('achievements-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'achievements-modal';
    modal.className = 'modal';
    modal.onclick = (e) => { if (e.target === modal) modal.style.display = 'none'; };
    modal.innerHTML = `
      <div class="modal-content modal-large">
        <div class="modal-header"><div><h2>🏅 ${t('achievements')}</h2><p class="modal-subtitle" id="ach-count"></p></div>
        <button onclick="closeModal('achievements-modal')" class="btn-close">✕</button></div>
        <div class="modal-tabs">
          <button class="tab active" onclick="filterAchievements('all',this)">All</button>
          <button class="tab" onclick="filterAchievements('catch',this)">🎯</button>
          <button class="tab" onclick="filterAchievements('battle',this)">⚔️</button>
          <button class="tab" onclick="filterAchievements('gym',this)">🏟️</button>
          <button class="tab" onclick="filterAchievements('special',this)">⭐</button>
        </div>
        <div id="ach-list"></div>
      </div>`;
    document.getElementById('modal-container').appendChild(modal);
  }

  modal.style.display = 'flex';
  sfx.play('menu_open');

  try {
    window._achData = await API.getAllAchievements();
    const earned = window._achData.filter(a => a.earned).length;
    document.getElementById('ach-count').textContent = `${earned}/${window._achData.length}`;
    renderAchievements(window._achData);
  } catch (err) { showToast('❌', err.message); }
}

function filterAchievements(cat, btn) {
  document.querySelectorAll('#achievements-modal .tab').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
  const filtered = cat === 'all' ? window._achData : window._achData.filter(a => a.category === cat);
  renderAchievements(filtered);
}

function renderAchievements(achievements) {
  const el = document.getElementById('ach-list');
  el.innerHTML = achievements.map((a, i) => {
    const pct = Math.min(100, a.progress);
    const frameLabel = a.frame ? `<span style="font-size:0.6rem;color:var(--gold)">🖼️ ${a.frame}</span>` : '';
    return `
      <div class="quest-card ${a.earned ? 'completed' : ''}" style="animation-delay:${i * 0.02}s">
        <span class="quest-icon" style="font-size:1.3rem;${a.earned ? '' : 'filter:grayscale(1);opacity:0.4'}">${a.icon}</span>
        <div class="quest-info">
          <h4>${a.name_vn} ${a.earned ? '✅' : ''}</h4>
          <div class="quest-desc">${a.description}</div>
          ${!a.earned ? `<div class="quest-progress-bar"><div class="quest-progress-fill" style="width:${pct}%"></div></div>
          <div class="quest-progress-text">${a.current_value}/${a.requirement_value}</div>` : ''}
        </div>
        <div style="text-align:right;flex-shrink:0">
          ${a.reward_gold > 0 ? `<div style="font-size:0.65rem;color:var(--gold)">🪙${a.reward_gold}</div>` : ''}
          ${frameLabel}
        </div>
      </div>`;
  }).join('');
}

// Check achievements after key actions
async function checkAchievementsQuietly() {
  try {
    const result = await API.checkAchievements();
    for (const a of result.new_achievements) {
      sfx.play('badge');
      showToast(a.icon, `🏅 ${a.name_vn}! +${a.reward_gold}G`);
      if (a.frame) showToast('🖼️', `${a.frame}!`);
      showCatchEffect();
    }
  } catch (e) {}
}

// ==========================================
// SIDEBAR
// ==========================================
function toggleSidebar() {
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebar-overlay');
  const isOpen = sidebar.classList.contains('open');

  if (isOpen) {
    sidebar.classList.remove('open');
    overlay.style.display = 'none';
    sfx.play('menu_close');
  } else {
    sidebar.classList.add('open');
    overlay.style.display = 'block';
    sfx.play('menu_open');
    updateSidebar();
  }
}

function updateSidebar() {
  if (!playerData) return;
  document.getElementById('sidebar-name').textContent = playerData.username;
  document.getElementById('sidebar-level').textContent = `Lv.${playerData.level}`;
  document.getElementById('sidebar-gold').textContent = playerData.gold || 0;
  document.getElementById('sidebar-balls').textContent = playerData.pokeballs;
  document.getElementById('sidebar-xp2').textContent = playerData.experience;
}

function toggleSound() {
  sfx.enabled = !sfx.enabled;
  if (sfx.enabled) {
    sfx.play('click');
    bgMusic.start();
  } else {
    bgMusic.stop();
  }
  document.getElementById('sound-label').textContent = sfx.enabled ? 'ON' : 'OFF';
}

// ==========================================
// PROFILE
// ==========================================
async function openProfile() {
  document.getElementById('profile-modal').style.display = 'flex';
  sfx.play('menu_open');

  const el = document.getElementById('profile-content');
  el.innerHTML = '<div style="text-align:center;padding:2rem"><div class="loading-spinner" style="margin:0 auto"></div></div>';

  try {
    const badges = await API.getMyBadges();
    const badgeIcons = ['🌊','🐲','👑','💨','🏮','🏪','⭐','🏔️'];

    el.innerHTML = `
      <div class="profile-card">
        <div class="profile-avatar">🎮</div>
        <h2 style="font-weight:900">${playerData.username}</h2>
        <p style="font-size:0.8rem;color:var(--text-muted)">Level ${playerData.level}</p>
      </div>
      <div class="profile-stats">
        <div class="profile-stat"><span class="profile-stat-val gold-text">${playerData.gold || 0}</span><span class="profile-stat-label">Gold</span></div>
        <div class="profile-stat"><span class="profile-stat-val">${playerData.pokeballs}</span><span class="profile-stat-label">Pokeball</span></div>
        <div class="profile-stat"><span class="profile-stat-val">${playerData.experience}</span><span class="profile-stat-label">XP</span></div>
      </div>
      <h3 style="font-size:0.85rem;margin-bottom:0.5rem">🏅 (${badges.length}/8)</h3>
      <div class="profile-badges">
        ${badgeIcons.map((icon, i) => {
          const earned = badges[i];
          return `<div class="quest-badge ${earned ? 'earned' : 'empty'}">${earned ? earned.badge_icon : icon}</div>`;
        }).join('')}
      </div>
    `;
  } catch (err) { el.innerHTML = `<p style="color:var(--primary)">${err.message}</p>`; }
}

// ==========================================
// TUTORIAL
// ==========================================
function getTutorialSteps() {
  return [
    { icon: '🐉', title: t('tutorial_welcome'), text: t('tutorial_welcome_text') },
    { icon: '🔍', title: t('tutorial_search'), text: t('tutorial_search_text') },
    { icon: '🔴', title: t('tutorial_catch'), text: t('tutorial_catch_text') },
    { icon: '⚔️', title: t('tutorial_battle'), text: t('tutorial_battle_text') },
    { icon: '🏟️', title: t('tutorial_gym'), text: t('tutorial_gym_text') },
    { icon: '☰', title: t('tutorial_menu'), text: t('tutorial_menu_text') },
  ];
}

let tutorialStep = 0;

function showTutorial() {
  tutorialStep = 0;
  document.getElementById('tutorial-overlay').style.display = 'flex';
  renderTutorialStep();
}

function renderTutorialStep() {
  const steps = getTutorialSteps();
  const step = steps[tutorialStep];
  document.getElementById('tutorial-content').innerHTML = `
    <div class="tutorial-step-icon">${step.icon}</div>
    <div class="tutorial-step-title">${step.title}</div>
    <div class="tutorial-step-text">${step.text}</div>
  `;

  document.getElementById('tutorial-dots').innerHTML = steps.map((_, i) =>
    `<div class="tutorial-dot ${i === tutorialStep ? 'active' : ''}"></div>`
  ).join('');

  const btn = document.getElementById('tutorial-btn');
  btn.textContent = tutorialStep === steps.length - 1 ? `${t('tutorial_start')} 🎮` : `${t('tutorial_next')} →`;
}

function nextTutorialStep() {
  sfx.play('click');
  tutorialStep++;
  if (tutorialStep >= getTutorialSteps().length) {
    document.getElementById('tutorial-overlay').style.display = 'none';
    localStorage.setItem('pokemon_vn_tutorial_done', '1');
    return;
  }
  renderTutorialStep();
}

// ==========================================
// LOADING HELPERS
// ==========================================
function showLoading() { document.getElementById('loading-overlay').style.display = 'flex'; }
function hideLoading() { document.getElementById('loading-overlay').style.display = 'none'; }

// ==========================================
// NOTIFICATION BADGES
// ==========================================
async function updateNotifications() {
  try {
    const quests = await API.getActiveQuests();
    const completedQuests = quests.filter(q => q.completed && !q.claimed).length;
    const notifQuest = document.getElementById('notif-quest');
    if (completedQuests > 0) {
      notifQuest.textContent = completedQuests;
      notifQuest.style.display = 'flex';
    } else {
      notifQuest.style.display = 'none';
    }
  } catch (e) {}
}

// ==========================================
// UI HELPERS
// ==========================================
function updateHUD() {
  if (!playerData) return;
  document.getElementById('hud-username').textContent = playerData.username;
  document.getElementById('hud-level').textContent = playerData.level;
  document.getElementById('hud-pokeballs').textContent = playerData.pokeballs;
  document.getElementById('hud-gold').textContent = playerData.gold || 0;
  const xpForLevel = playerData.level * 100;
  const xpPct = Math.min((playerData.experience % xpForLevel) / xpForLevel * 100, 100);
  document.getElementById('xp-fill').style.width = `${xpPct}%`;
}

function centerOnPlayer() {
  if (playerLat && playerLng && map) {
    map.setView([playerLat, playerLng], 16, { animate: true });
    showToast('📍', t('gps_updated'));
  }
}

// ==========================================
// TMA LOCATION MANAGER
// ==========================================
let tmaLocationInterval = null;

function initTMALocation() {
  const lm = window.Telegram.WebApp.LocationManager;
  lm.init(() => {
    if (!lm.isLocationAvailable) {
      showToast('📍', t('default_location'));
      return;
    }
    // Get location immediately
    requestTMALocation();
    // Poll every 10s (TMA doesn't have watchPosition)
    tmaLocationInterval = setInterval(requestTMALocation, 10000);
  });
}

function requestTMALocation() {
  const lm = window.Telegram.WebApp.LocationManager;
  if (!lm.isInited || !lm.isLocationAvailable) return;

  lm.getLocation((data) => {
    if (data) {
      onLocationUpdate({ coords: { latitude: data.latitude, longitude: data.longitude } });
    }
  });
}

function refreshLocation() {
  showToast('📍', t('gps_updating'));

  // Use TMA LocationManager if available
  if (isTMA && window.Telegram.WebApp.LocationManager?.isInited) {
    const lm = window.Telegram.WebApp.LocationManager;

    if (!lm.isLocationAvailable) {
      lm.openSettings(); // Open Telegram location settings
      return;
    }

    lm.getLocation((data) => {
      if (data) {
        onLocationUpdate({ coords: { latitude: data.latitude, longitude: data.longitude } });
        map.setView([data.latitude, data.longitude], 16, { animate: true });
        showToast('✅', t('gps_updated'));
        sfx.play('click');
      } else {
        lm.openSettings();
        showToast('❌', t('no_location'));
      }
    });
    return;
  }

  // Fallback to browser GPS
  if (!navigator.geolocation) {
    showToast('❌', t('no_location'));
    return;
  }
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      onLocationUpdate(pos);
      map.setView([pos.coords.latitude, pos.coords.longitude], 16, { animate: true });
      showToast('✅', t('gps_updated'));
      sfx.play('click');
    },
    () => showToast('❌', t('no_location')),
    { enableHighAccuracy: true, maximumAge: 0, timeout: 10000 }
  );
}

function closeModal(id) {
  const modal = document.getElementById(id);
  if (!modal) return;
  modal.classList.add('closing');
  setTimeout(() => {
    modal.style.display = 'none';
    modal.classList.remove('closing');
  }, 200);
}

// Haptic feedback (TMA + browser)
function haptic(type = 'impact') {
  try {
    if (isTMA && window.Telegram.WebApp.HapticFeedback) {
      if (type === 'impact') window.Telegram.WebApp.HapticFeedback.impactOccurred('medium');
      else if (type === 'success') window.Telegram.WebApp.HapticFeedback.notificationOccurred('success');
      else if (type === 'error') window.Telegram.WebApp.HapticFeedback.notificationOccurred('error');
      else if (type === 'light') window.Telegram.WebApp.HapticFeedback.impactOccurred('light');
    } else if (navigator.vibrate) {
      if (type === 'impact') navigator.vibrate(30);
      else if (type === 'success') navigator.vibrate([30, 50, 30]);
      else if (type === 'error') navigator.vibrate([50, 30, 50, 30, 50]);
      else if (type === 'light') navigator.vibrate(15);
    }
  } catch (e) {}
}

// Map ambient particles
function initMapAmbient() {
  const container = document.getElementById('map-ambient');
  if (!container) return;

  const particles = ['🍃', '🌸', '✨', '🍂'];
  for (let i = 0; i < 12; i++) {
    const el = document.createElement('div');
    const isLeaf = Math.random() < 0.6;
    el.className = `ambient-particle ${isLeaf ? 'ambient-leaf' : 'ambient-sparkle'}`;
    if (isLeaf) el.textContent = particles[Math.floor(Math.random() * particles.length)];
    el.style.left = `${Math.random() * 100}%`;
    el.style.animationDelay = `${Math.random() * 8}s`;
    el.style.animationDuration = `${6 + Math.random() * 6}s`;
    container.appendChild(el);
  }
}

// Add rarity class to monster cards
function getCardRarityClass(rarity) {
  if (rarity === 'legendary') return 'monster-card-legendary';
  if (rarity === 'rare') return 'monster-card-rare';
  if (rarity === 'uncommon') return 'monster-card-uncommon';
  return '';
}

function showToast(icon, msg) {
  const toast = document.getElementById('toast');
  document.getElementById('toast-icon').textContent = icon;
  document.getElementById('toast-text').textContent = msg;
  toast.classList.remove('show');
  void toast.offsetWidth;
  toast.classList.add('show');
  sfx.play('toast');
  setTimeout(() => toast.classList.remove('show'), 3000);
}

function sleep(ms) { return new Promise(resolve => setTimeout(resolve, ms)); }

function typeNameVN(type) {
  return t('type_' + type) || type;
}

function rarityNameVN(rarity) {
  return t('rarity_' + rarity) || rarity;
}

function regionNameVN(region) {
  return t('region_' + region) || region;
}

// Close modals
document.addEventListener('click', (e) => {
  if (e.target.classList.contains('modal')) {
    e.target.style.display = 'none';
    currentEncounter = null;
    currentLandmark = null;
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    document.querySelectorAll('.modal').forEach(m => m.style.display = 'none');
    document.getElementById('pokeball-anim').style.display = 'none';
    currentEncounter = null;
    currentLandmark = null;
  }
});

// ==========================================
// AUTO START
// ==========================================
// ==========================================
// SPLASH SCREEN
// ==========================================
function initSplashParticles() {
  const container = document.getElementById('splash-particles');
  if (!container) return;
  const emojis = ['🐉', '🐢', '🦊', '🐲', '🌟', '⭐', '🔴', '🦅', '🐠', '💫', '✨', '🌺'];
  for (let i = 0; i < 20; i++) {
    const el = document.createElement('div');
    el.className = 'splash-particle';
    const useEmoji = Math.random() < 0.5;
    if (useEmoji) {
      el.textContent = emojis[Math.floor(Math.random() * emojis.length)];
      el.style.fontSize = `${0.8 + Math.random() * 1.2}rem`;
    } else {
      el.style.width = `${2 + Math.random() * 4}px`;
      el.style.height = el.style.width;
      el.style.background = ['#00d4ff', '#ff2d55', '#ffd60a', '#00ff88', '#bf5af2'][Math.floor(Math.random() * 5)];
      el.style.opacity = '0.4';
    }
    el.style.left = `${Math.random() * 100}%`;
    el.style.animationDuration = `${5 + Math.random() * 8}s`;
    el.style.animationDelay = `${Math.random() * 5}s`;
    container.appendChild(el);
  }
}

function switchSplashLang(lang, btn) {
  setLang(lang);
  document.querySelectorAll('.lang-btn').forEach(b => b.classList.remove('lang-active'));
  btn.classList.add('lang-active');
  sfx.play('click');

  // Update splash text
  document.querySelector('.splash-play-text').textContent = t('splash_play');
  document.querySelector('.splash-tagline').textContent = t('splash_tagline');
  document.querySelector('.splash-footer span').textContent = t('splash_sound_note');
}

function cycleLang() {
  const langs = ['vi', 'en', 'ko'];
  const labels = { vi: 'VI', en: 'EN', ko: 'KO' };
  const idx = langs.indexOf(currentLang);
  const next = langs[(idx + 1) % langs.length];
  setLang(next);
  document.getElementById('lang-label').textContent = labels[next];
  sfx.play('click');
  showToast('🌐', t('language') + ': ' + t('lang_' + next));
}

function exitSplash() {
  const splash = document.getElementById('splash-screen');
  splash.classList.add('exiting');
  if (tipInterval) clearInterval(tipInterval);

  bgMusic.start();
  sfx.init();

  setTimeout(() => {
    splash.style.display = 'none';
  }, 800);
}

// Splash tips
const SPLASH_TIPS = [
  'Tap monsters on the map to catch them!',
  'Visit Pokestops to get free Pokeballs',
  'Battle at Gyms to earn Badges',
  'Spin the Lucky Wheel for free rewards daily',
  'Collect all 54 monsters to complete the Pokedex',
  'Breed monsters to create stronger offspring',
  'Weather affects which monsters appear!',
  'Shiny monsters have boosted stats ✨',
];

let tipInterval = null;

function initSplash() {
  initSplashParticles();
  initSplashCanvas();

  // Apply saved language
  const savedLang = localStorage.getItem('pokemon_vn_lang') || 'en';
  currentLang = savedLang;
  document.querySelectorAll('.lang-btn').forEach(b => b.classList.remove('lang-active'));
  const idx = { vi: 0, en: 1, ko: 2 }[savedLang] || 0;
  document.querySelectorAll('.lang-btn')[idx]?.classList.add('lang-active');

  const playText = document.querySelector('.splash-play-text');
  if (playText) playText.textContent = t('splash_play');
  const tagline = document.querySelector('.splash-tagline');
  if (tagline) tagline.textContent = t('splash_tagline');

  // Rotating tips
  const tipEl = document.getElementById('splash-tip');
  if (tipEl) {
    tipEl.textContent = SPLASH_TIPS[0];
    let tipIdx = 0;
    tipInterval = setInterval(() => {
      tipIdx = (tipIdx + 1) % SPLASH_TIPS.length;
      tipEl.style.opacity = '0';
      setTimeout(() => {
        tipEl.textContent = SPLASH_TIPS[tipIdx];
        tipEl.style.opacity = '1';
      }, 300);
    }, 4000);
  }
}

function initSplashCanvas() {
  const canvas = document.getElementById('splash-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  // Draw grid lines
  ctx.strokeStyle = 'rgba(0,212,255,0.06)';
  ctx.lineWidth = 0.5;
  const gridSize = 40;
  for (let x = 0; x < canvas.width; x += gridSize) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke();
  }
  for (let y = 0; y < canvas.height; y += gridSize) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
  }
}

document.addEventListener('DOMContentLoaded', initSplash);

window.addEventListener('load', async () => {
  // Telegram Mini App auto-login
  if (isTMA) {
    try {
      const tg = window.Telegram.WebApp;
      tg.ready();
      tg.expand();

      // Detect fullscreen vs normal
      const isFullscreen = tg.isFullscreen || tg.viewportHeight === window.innerHeight;

      if (isFullscreen) {
        document.body.classList.add('tma-fullscreen');
        // Set CSS variables from TMA safe area
        const safeTop = tg.safeAreaInset?.top || tg.contentSafeAreaInset?.top || 0;
        const safeBottom = tg.safeAreaInset?.bottom || tg.contentSafeAreaInset?.bottom || 0;
        document.documentElement.style.setProperty('--tma-safe-top', safeTop + 'px');
        document.documentElement.style.setProperty('--tma-safe-bottom', safeBottom + 'px');
      } else {
        document.body.classList.add('tma-mode');
      }

      // Listen for viewport changes (user might toggle fullscreen)
      tg.onEvent('viewportChanged', () => {
        if (tg.isExpanded) {
          document.body.classList.remove('tma-mode');
          document.body.classList.add('tma-fullscreen');
        }
      });

      // Theme from Telegram
      if (tg.colorScheme === 'light') {
        // Keep dark theme anyway for gaming feel
      }

      const data = await API.telegramLogin();
      authToken = data.token;
      playerData = data.player;
      localStorage.setItem('pokemon_vn_token', authToken);

      // Skip auth screen, go straight to game
      startGame();
      return;
    } catch (err) {
      console.error('TMA login failed:', err);
      // Fall through to normal login
    }
  }

  // Normal web login
  if (authToken) {
    try {
      await API.getInventory();
      playerData = playerData || { username: 'Player', level: 1, experience: 0, pokeballs: 20, gold: 500 };
      startGame();
    } catch { logout(); }
  }
});
