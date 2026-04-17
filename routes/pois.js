const router = require('express').Router();
const pool = require('../db/pool');
const auth = require('../middleware/auth');

// POI categories with rich descriptions and tags
const POI_CATEGORIES = {
  convenience: {
    query: '["shop"="convenience"]',
    icon: '🏪', type: 'pokestop', label: 'Cua hang tien loi',
    desc: 'Cua hang tien loi phuc vu 24/7, ban do an nhe, nuoc uong, va cac vat dung thiet yeu hang ngay.',
    tags: ['🕐 24/7', '🥤 Do uong', '🍙 An nhe'],
    reward: { balls: 2, gold: 15 },
  },
  supermarket: {
    query: '["shop"="supermarket"]',
    icon: '🛒', type: 'pokestop', label: 'Sieu thi',
    desc: 'Sieu thi lon voi hang nghin san pham tu thuc pham tuoi song, do gia dung den do dien tu.',
    tags: ['🛍️ Mua sam', '🥩 Thuc pham', '🏷️ Khuyen mai'],
    reward: { balls: 3, gold: 25 },
  },
  cafe: {
    query: '["amenity"="cafe"]',
    icon: '☕', type: 'pokestop', label: 'Quan ca phe',
    desc: 'Quan ca phe - noi ly tuong de thu gian, gap go ban be va thuong thuc ca phe Viet Nam noi tieng the gioi.',
    tags: ['☕ Ca phe', '🧋 Tra sua', '📶 WiFi'],
    reward: { balls: 1, gold: 10 },
  },
  restaurant: {
    query: '["amenity"="restaurant"]',
    icon: '🍜', type: 'pokestop', label: 'Nha hang',
    desc: 'Nha hang phuc vu cac mon an ngon, tu am thuc Viet Nam truyen thong den am thuc quoc te.',
    tags: ['🍽️ An uong', '👨‍🍳 Dau bep', '⭐ Danh gia'],
    reward: { balls: 1, gold: 15 },
  },
  fast_food: {
    query: '["amenity"="fast_food"]',
    icon: '🍔', type: 'pokestop', label: 'Fast food',
    desc: 'Chuoi nha hang thuc an nhanh phuc vu hamburger, ga ran, pizza va nhieu mon an nhanh khac.',
    tags: ['🍟 Nhanh', '💰 Re', '🚀 Tien loi'],
    reward: { balls: 1, gold: 10 },
  },
  school: {
    query: '["amenity"="school"]',
    icon: '🏫', type: 'gym', label: 'Truong hoc',
    desc: 'Truong hoc - noi dao tao the he tuong lai cua Viet Nam. Day la dia diem training tot de nang cao trinh do quai vat.',
    tags: ['📚 Giao duc', '👩‍🏫 Giao vien', '🎒 Hoc sinh'],
    reward: { balls: 2, gold: 20 },
  },
  university: {
    query: '["amenity"="university"]',
    icon: '🎓', type: 'gym', label: 'Dai hoc',
    desc: 'Truong dai hoc - trung tam tri thuc va nghien cuu bac nhat. Quai vat duoc training tai day se manh hon dang ke.',
    tags: ['🎓 Dai hoc', '🔬 Nghien cuu', '📖 Tri thuc'],
    reward: { balls: 3, gold: 30 },
  },
  hospital: {
    query: '["amenity"="hospital"]',
    icon: '🏥', type: 'pokestop', label: 'Benh vien',
    desc: 'Benh vien cung cap dich vu y te va cham soc suc khoe. Quai vat cua ban co the duoc hoi phuc tai day.',
    tags: ['🩺 Y te', '💉 Chua tri', '🚑 Cap cuu'],
    reward: { balls: 2, gold: 20 },
  },
  pharmacy: {
    query: '["amenity"="pharmacy"]',
    icon: '💊', type: 'pokestop', label: 'Nha thuoc',
    desc: 'Nha thuoc ban thuoc va cac san pham cham soc suc khoe. Tim thuoc hoi phuc cho quai vat tai day.',
    tags: ['💊 Thuoc', '🏥 Suc khoe'],
    reward: { balls: 1, gold: 10 },
  },
  bank: {
    query: '["amenity"="bank"]',
    icon: '🏦', type: 'pokestop', label: 'Ngan hang',
    desc: 'Ngan hang cung cap dich vu tai chinh. Ghe tham de nhan bonus Gold cho hanh trinh cua ban.',
    tags: ['💰 Tai chinh', '💳 The', '🔒 An toan'],
    reward: { balls: 1, gold: 30 },
  },
  atm: {
    query: '["amenity"="atm"]',
    icon: '🏧', type: 'pokestop', label: 'ATM',
    desc: 'May rut tien tu dong. Nhan mot it Gold mien phi khi ghe qua.',
    tags: ['💳 Rut tien', '🕐 24/7'],
    reward: { balls: 0, gold: 10 },
  },
  cinema: {
    query: '["amenity"="cinema"]',
    icon: '🎬', type: 'gym', label: 'Rap phim',
    desc: 'Rap chieu phim voi man hinh lon va am thanh vong. Noi tot nhat de training quai vat voi ky thuat chieu dau tien tien.',
    tags: ['🎬 Phim', '🍿 Bap rang', '🎭 Giai tri'],
    reward: { balls: 2, gold: 25 },
  },
  mall: {
    query: '["shop"="mall"]',
    icon: '🏬', type: 'gym', label: 'Trung tam thuong mai',
    desc: 'Trung tam thuong mai lon voi hang tram cua hang, khu vui choi, rap phim va am thuc. Gym manh nhat khu vuc.',
    tags: ['🛍️ Mua sam', '🎮 Giai tri', '🍽️ Am thuc', '❄️ May lanh'],
    reward: { balls: 3, gold: 35 },
  },
  temple: {
    query: '["amenity"="place_of_worship"]["religion"="buddhist"]',
    icon: '🛕', type: 'gym', label: 'Chua / Den',
    desc: 'Chua, den - noi linh thieng cua van hoa Viet Nam. Quai vat he Linh se duoc tang suc manh khi training tai day.',
    tags: ['🙏 Tam linh', '🔔 Chuong', '🪷 Hoa sen'],
    reward: { balls: 2, gold: 20 },
  },
  park: {
    query: '["leisure"="park"]',
    icon: '🌳', type: 'gym', label: 'Cong vien',
    desc: 'Cong vien cay xanh - la phoi xanh cua thanh pho. Dia diem ly tuong de training quai vat he Dat va Gio.',
    tags: ['🌿 Thien nhien', '🏃 The duc', '🌸 Hoa'],
    reward: { balls: 2, gold: 15 },
  },
  gym_fitness: {
    query: '["leisure"="fitness_centre"]',
    icon: '💪', type: 'gym', label: 'Phong tap',
    desc: 'Phong tap the duc the hinh. Noi tot nhat de nang cao suc manh va the luc cho quai vat.',
    tags: ['💪 The luc', '🏋️ Tap luyen', '💯 Suc manh'],
    reward: { balls: 1, gold: 20 },
  },
  gas_station: {
    query: '["amenity"="fuel"]',
    icon: '⛽', type: 'pokestop', label: 'Tram xang',
    desc: 'Tram xang dau phuc vu 24/7. Ghe qua nap nang luong cho hanh trinh dai.',
    tags: ['⛽ Nhien lieu', '🕐 24/7'],
    reward: { balls: 1, gold: 10 },
  },
  post_office: {
    query: '["amenity"="post_office"]',
    icon: '📮', type: 'pokestop', label: 'Buu dien',
    desc: 'Buu dien cung cap dich vu gui thu, buu pham va chuyen phat nhanh khap ca nuoc.',
    tags: ['📬 Thu', '📦 Buu pham', '🚚 Chuyen phat'],
    reward: { balls: 1, gold: 10 },
  },
};

const poiCache = new Map();
const CACHE_TTL = 10 * 60 * 1000;

function getCacheKey(lat, lng) {
  return `${(lat * 200).toFixed(0)}_${(lng * 200).toFixed(0)}`;
}

// Fetch POIs
router.get('/nearby', auth, async (req, res) => {
  try {
    const { lat, lng, radius = 800 } = req.query;
    if (!lat || !lng) return res.status(400).json({ error: 'lat and lng required' });

    const cacheKey = getCacheKey(lat, lng);
    const cached = poiCache.get(cacheKey);
    if (cached && Date.now() - cached.time < CACHE_TTL) {
      return res.json(cached.data);
    }

    const bbox = getBBox(parseFloat(lat), parseFloat(lng), parseInt(radius));
    const queries = Object.entries(POI_CATEGORIES).map(([key, cat]) =>
      `node${cat.query}(${bbox});`
    ).join('\n');

    const overpassQuery = `[out:json][timeout:10];(\n${queries}\n);out center 200;`;

    const response = await fetch('https://overpass-api.de/api/interpreter', {
      method: 'POST',
      body: `data=${encodeURIComponent(overpassQuery)}`,
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    });

    if (!response.ok) return res.json([]);

    const data = await response.json();

    const pois = data.elements
      .filter(e => e.lat && e.lon && e.tags)
      .map(e => {
        const cat = matchCategory(e.tags);
        if (!cat) return null;

        // Build rich description
        const brand = e.tags.brand || e.tags['brand:vi'] || '';
        const address = [e.tags['addr:street'], e.tags['addr:housenumber'], e.tags['addr:city']].filter(Boolean).join(', ');
        const phone = e.tags.phone || e.tags['contact:phone'] || '';
        const website = e.tags.website || e.tags['contact:website'] || '';
        const openHours = e.tags.opening_hours || '';
        const cuisine = e.tags.cuisine || '';

        return {
          id: `osm_${e.id}`,
          name: e.tags.name || e.tags['name:vi'] || (brand ? brand : cat.label),
          lat: e.lat,
          lng: e.lon,
          icon: cat.icon,
          type: cat.type,
          category: cat.label,
          desc: cat.desc,
          tags: [...cat.tags],
          brand,
          address,
          phone,
          website,
          openHours,
          cuisine,
          reward: cat.reward,
        };
      })
      .filter(Boolean)
      .slice(0, 150);

    poiCache.set(cacheKey, { data: pois, time: Date.now() });
    res.json(pois);
  } catch (err) {
    console.error('POI fetch error:', err.message);
    res.json([]);
  }
});

// Visit POI (1 per POI per day, must be within 200m)
router.post('/visit', auth, async (req, res) => {
  try {
    const { poi_id, category, lat, lng, poi_lat, poi_lng } = req.body;
    if (!poi_id) return res.status(400).json({ error: 'poi_id required' });

    // Check distance (must be within 200m)
    if (lat && lng && poi_lat && poi_lng) {
      const dist = getDistanceMeters(lat, lng, poi_lat, poi_lng);
      if (dist > 200) {
        return res.json({ success: false, too_far: true, distance: Math.round(dist), message: `Qua xa! Con ${Math.round(dist - 200)}m nua. Di lai gan hon.` });
      }
    }

    // Check daily limit
    const today = new Date().toISOString().split('T')[0];
    const visited = await pool.query(
      'SELECT id FROM poi_visits WHERE player_id = $1 AND poi_id = $2 AND visited_at = $3',
      [req.player.id, poi_id, today]
    );

    if (visited.rows.length > 0) {
      return res.json({ success: false, already_visited: true, message: 'Da nhan thuong hom nay! Quay lai ngay mai.' });
    }

    // Find reward by category
    const cat = Object.values(POI_CATEGORIES).find(c => c.label === category);
    const reward = cat ? cat.reward : { balls: 1, gold: 10 };

    // Give reward
    await pool.query(
      'UPDATE players SET pokeballs = pokeballs + $1, gold = gold + $2 WHERE id = $3',
      [reward.balls, reward.gold, req.player.id]
    );

    // Log visit
    await pool.query(
      'INSERT INTO poi_visits (player_id, poi_id, visited_at) VALUES ($1, $2, $3)',
      [req.player.id, poi_id, today]
    );

    const updated = await pool.query('SELECT gold, pokeballs FROM players WHERE id = $1', [req.player.id]);

    res.json({
      success: true,
      pokeballs_gained: reward.balls,
      gold_gained: reward.gold,
      gold: updated.rows[0].gold,
      pokeballs: updated.rows[0].pokeballs,
    });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

function getDistanceMeters(lat1, lng1, lat2, lng2) {
  const R = 6371000;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function getBBox(lat, lng, radius) {
  const latD = radius / 111000;
  const lngD = radius / (111000 * Math.cos(lat * Math.PI / 180));
  return `${lat - latD},${lng - lngD},${lat + latD},${lng + lngD}`;
}

function matchCategory(tags) {
  for (const [key, cat] of Object.entries(POI_CATEGORIES)) {
    if (tags.shop === 'convenience' && key === 'convenience') return cat;
    if (tags.shop === 'supermarket' && key === 'supermarket') return cat;
    if (tags.shop === 'mall' && key === 'mall') return cat;
    if (tags.amenity === 'cafe' && key === 'cafe') return cat;
    if (tags.amenity === 'restaurant' && key === 'restaurant') return cat;
    if (tags.amenity === 'fast_food' && key === 'fast_food') return cat;
    if (tags.amenity === 'school' && key === 'school') return cat;
    if (tags.amenity === 'university' && key === 'university') return cat;
    if (tags.amenity === 'hospital' && key === 'hospital') return cat;
    if (tags.amenity === 'pharmacy' && key === 'pharmacy') return cat;
    if (tags.amenity === 'bank' && key === 'bank') return cat;
    if (tags.amenity === 'atm' && key === 'atm') return cat;
    if (tags.amenity === 'cinema' && key === 'cinema') return cat;
    if (tags.amenity === 'place_of_worship' && key === 'temple') return cat;
    if (tags.leisure === 'park' && key === 'park') return cat;
    if (tags.leisure === 'fitness_centre' && key === 'gym_fitness') return cat;
    if (tags.amenity === 'fuel' && key === 'gas_station') return cat;
    if (tags.amenity === 'post_office' && key === 'post_office') return cat;
  }
  return null;
}

module.exports = router;
