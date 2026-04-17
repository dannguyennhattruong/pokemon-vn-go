const router = require('express').Router();
const pool = require('../db/pool');
const auth = require('../middleware/auth');

// Get nearby landmarks
router.get('/nearby', auth, async (req, res) => {
  try {
    const { lat, lng, radius = 2000 } = req.query;
    if (!lat || !lng) return res.status(400).json({ error: 'lat and lng required' });

    const result = await pool.query(
      `SELECT id, name, description, type, region, image_url, lore, year_built,
              ST_X(location::geometry) as lng, ST_Y(location::geometry) as lat,
              ST_Distance(location, ST_GeogFromText($1)) as distance
       FROM landmarks
       WHERE ST_DWithin(location, ST_GeogFromText($1), $2)
       ORDER BY distance`,
      [`POINT(${lng} ${lat})`, radius]
    );

    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Visit a pokestop (get pokeballs) - must be within 200m
router.post('/visit/:landmarkId', auth, async (req, res) => {
  try {
    const { landmarkId } = req.params;
    const { player_lat, player_lng } = req.body;

    const landmark = await pool.query(
      `SELECT *, ST_X(location::geometry) as lng, ST_Y(location::geometry) as lat FROM landmarks WHERE id = $1 AND type = $2`,
      [landmarkId, 'pokestop']
    );
    if (landmark.rows.length === 0) {
      return res.status(404).json({ error: 'Pokestop not found' });
    }

    // Check distance
    if (player_lat && player_lng) {
      const lm = landmark.rows[0];
      const R = 6371000;
      const dLat = (lm.lat - player_lat) * Math.PI / 180;
      const dLng = (lm.lng - player_lng) * Math.PI / 180;
      const a = Math.sin(dLat/2)**2 + Math.cos(player_lat*Math.PI/180)*Math.cos(lm.lat*Math.PI/180)*Math.sin(dLng/2)**2;
      const dist = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
      if (dist > 200) {
        return res.json({ success: false, too_far: true, distance: Math.round(dist), message: `Qua xa! Con ${Math.round(dist-200)}m. Di lai gan hon.` });
      }
    }

    const ballsGained = Math.floor(Math.random() * 3) + 2;
    const goldGained = Math.floor(Math.random() * 20) + 10;
    await pool.query('UPDATE players SET pokeballs = pokeballs + $1, gold = gold + $2 WHERE id = $3', [ballsGained, goldGained, req.player.id]);

    res.json({ success: true, pokeballs_gained: ballsGained, gold_gained: goldGained, landmark: landmark.rows[0].name });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
