const router = require('express').Router();
const pool = require('../db/pool');
const auth = require('../middleware/auth');

// Spawn monsters around a location (called periodically by client)
router.post('/generate', auth, async (req, res) => {
  try {
    const { lat, lng } = req.body;
    if (!lat || !lng) return res.status(400).json({ error: 'lat and lng required' });

    // Check existing spawns nearby (don't over-spawn)
    const existing = await pool.query(
      `SELECT COUNT(*) FROM wild_spawns
       WHERE ST_DWithin(location, ST_GeogFromText($1), 500)
         AND is_caught = FALSE AND expires_at > NOW()`,
      [`POINT(${lng} ${lat})`]
    );

    const currentCount = parseInt(existing.rows[0].count);
    const maxSpawns = 15;

    if (currentCount >= maxSpawns) {
      return res.json({ spawned: 0, message: 'Khu vuc da day quai vat!' });
    }

    const toSpawn = Math.min(Math.floor(Math.random() * 4) + 2, maxSpawns - currentCount);

    // Pick random monsters weighted by rarity
    const monsters = await pool.query(
      `SELECT id, rarity FROM monster_types ORDER BY
        CASE rarity
          WHEN 'common' THEN random() * 0.6
          WHEN 'uncommon' THEN random() * 0.25
          WHEN 'rare' THEN random() * 0.12
          WHEN 'legendary' THEN random() * 0.03
        END DESC
       LIMIT $1`,
      [toSpawn]
    );

    let spawned = 0;
    for (const monster of monsters.rows) {
      // Random offset within ~500m
      const offsetLat = (Math.random() - 0.5) * 0.009;
      const offsetLng = (Math.random() - 0.5) * 0.009;
      const spawnLat = parseFloat(lat) + offsetLat;
      const spawnLng = parseFloat(lng) + offsetLng;

      // Expire in 15-30 minutes
      const expireMinutes = Math.floor(Math.random() * 16) + 15;

      // 1/200 chance of shiny
      const isShiny = Math.random() < 0.005;

      await pool.query(
        `INSERT INTO wild_spawns (monster_type_id, location, expires_at, is_shiny)
         VALUES ($1, ST_GeogFromText($2), NOW() + INTERVAL '${expireMinutes} minutes', $3)`,
        [monster.id, `POINT(${spawnLng} ${spawnLat})`, isShiny]
      );
      spawned++;
    }

    res.json({ spawned, message: `${spawned} monsters appeared nearby!` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Clean up expired spawns
router.delete('/cleanup', async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM wild_spawns WHERE expires_at < NOW()');
    res.json({ deleted: result.rowCount });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
