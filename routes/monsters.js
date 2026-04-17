const router = require('express').Router();
const pool = require('../db/pool');
const auth = require('../middleware/auth');

// Get all monster types (Pokédex)
router.get('/pokedex', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM monster_types ORDER BY id');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get nearby wild monsters (within radius in meters)
router.get('/wild', auth, async (req, res) => {
  try {
    const { lat, lng, radius = 500 } = req.query;
    if (!lat || !lng) return res.status(400).json({ error: 'lat and lng required' });

    // Update player location
    await pool.query(
      'UPDATE players SET last_location = ST_GeogFromText($1) WHERE id = $2',
      [`POINT(${lng} ${lat})`, req.player.id]
    );

    // Find wild monsters within radius
    const result = await pool.query(
      `SELECT ws.id, ws.spawned_at, ws.expires_at,
              ST_X(ws.location::geometry) as lng, ST_Y(ws.location::geometry) as lat,
              ST_Distance(ws.location, ST_GeogFromText($1)) as distance,
              ws.is_shiny,
              mt.id as monster_type_id, mt.name, mt.name_vn, mt.type, mt.rarity, mt.image_url
       FROM wild_spawns ws
       JOIN monster_types mt ON ws.monster_type_id = mt.id
       WHERE ST_DWithin(ws.location, ST_GeogFromText($1), $2)
         AND ws.is_caught = FALSE
         AND ws.expires_at > NOW()
       ORDER BY distance`,
      [`POINT(${lng} ${lat})`, radius]
    );

    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Catch a wild monster
router.post('/catch/:spawnId', auth, async (req, res) => {
  try {
    const { spawnId } = req.params;

    // Get spawn info
    const spawnResult = await pool.query(
      `SELECT ws.*, mt.* FROM wild_spawns ws
       JOIN monster_types mt ON ws.monster_type_id = mt.id
       WHERE ws.id = $1 AND ws.is_caught = FALSE AND ws.expires_at > NOW()`,
      [spawnId]
    );

    if (spawnResult.rows.length === 0) {
      return res.status(404).json({ error: 'Monster not found or already caught' });
    }

    // Check pokeballs
    const playerResult = await pool.query('SELECT pokeballs FROM players WHERE id = $1', [req.player.id]);
    if (playerResult.rows[0].pokeballs <= 0) {
      return res.status(400).json({ error: 'No pokeballs left!' });
    }

    // Use a pokeball
    await pool.query('UPDATE players SET pokeballs = pokeballs - 1 WHERE id = $1', [req.player.id]);

    const monster = spawnResult.rows[0];
    const catchRoll = Math.random();

    if (catchRoll <= monster.catch_rate) {
      // Caught! Add random stat variation (+/- 15%)
      const variation = () => 0.85 + Math.random() * 0.3; // 0.85 - 1.15

      // Shiny bonus: +10% stats
      const shinyBonus = monster.is_shiny ? 1.1 : 1.0;

      const caught = await pool.query(
        `INSERT INTO player_monsters (player_id, monster_type_id, hp, attack, defense, speed, caught_location, is_shiny)
         VALUES ($1, $2, $3, $4, $5, $6, (SELECT location FROM wild_spawns WHERE id = $7), $8)
         RETURNING *`,
        [
          req.player.id,
          monster.monster_type_id,
          Math.floor(monster.base_hp * variation() * shinyBonus),
          Math.floor(monster.base_attack * variation() * shinyBonus),
          Math.floor(monster.base_defense * variation() * shinyBonus),
          Math.floor(monster.base_speed * variation() * shinyBonus),
          spawnId,
          monster.is_shiny || false,
        ]
      );

      // Mark as caught
      await pool.query('UPDATE wild_spawns SET is_caught = TRUE WHERE id = $1', [spawnId]);

      // Update pokedex
      await pool.query(
        `INSERT INTO player_pokedex (player_id, monster_type_id, times_caught)
         VALUES ($1, $2, 1)
         ON CONFLICT (player_id, monster_type_id) DO UPDATE SET times_caught = player_pokedex.times_caught + 1`,
        [req.player.id, monster.monster_type_id]
      );

      // Give XP and Gold
      const xpGain = { common: 50, uncommon: 100, rare: 200, legendary: 500 }[monster.rarity] || 50;
      const goldGain = { common: 20, uncommon: 50, rare: 120, legendary: 300 }[monster.rarity] || 20;
      await pool.query('UPDATE players SET experience = experience + $1, gold = gold + $2, level = GREATEST(1, (experience + $1) / 100 + 1), total_catches = total_catches + 1 WHERE id = $3', [xpGain, goldGain, req.player.id]);

      res.json({ success: true, caught: true, monster: caught.rows[0], xp_gained: xpGain, gold_gained: goldGain, is_shiny: monster.is_shiny || false });
    } else {
      res.json({ success: true, caught: false, message: 'Monster escaped!' });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Player's inventory
router.get('/inventory', auth, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT pm.*, mt.name, mt.name_vn, mt.type, mt.rarity, mt.image_url
       FROM player_monsters pm
       JOIN monster_types mt ON pm.monster_type_id = mt.id
       WHERE pm.player_id = $1
       ORDER BY pm.caught_at DESC`,
      [req.player.id]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
