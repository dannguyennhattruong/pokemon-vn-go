const router = require('express').Router();
const pool = require('../db/pool');
const auth = require('../middleware/auth');

const EGG_TIERS = {
  2: { distance: 2000, rarities: ['common', 'common', 'common', 'uncommon'] },
  5: { distance: 5000, rarities: ['uncommon', 'uncommon', 'rare', 'common'] },
  10: { distance: 10000, rarities: ['rare', 'rare', 'legendary', 'uncommon'] },
};

// Get player's eggs
router.get('/my', auth, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT pe.*, mt.name, mt.name_vn, mt.type, mt.rarity
       FROM player_eggs pe JOIN monster_types mt ON pe.monster_type_id = mt.id
       WHERE pe.player_id = $1 AND pe.hatched = FALSE
       ORDER BY pe.obtained_at`,
      [req.player.id]
    );
    res.json(result.rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Obtain egg from pokestop (called after visiting)
router.post('/obtain', auth, async (req, res) => {
  try {
    // Max 9 eggs
    const count = await pool.query(
      'SELECT COUNT(*) FROM player_eggs WHERE player_id = $1 AND hatched = FALSE', [req.player.id]
    );
    if (parseInt(count.rows[0].count) >= 9) {
      return res.json({ obtained: false, message: 'Tui trung da day (9/9)!' });
    }

    // Random tier: 60% 2km, 30% 5km, 10% 10km
    const roll = Math.random();
    const tier = roll < 0.6 ? 2 : roll < 0.9 ? 5 : 10;
    const config = EGG_TIERS[tier];

    // Pick random monster by rarity
    const rarity = config.rarities[Math.floor(Math.random() * config.rarities.length)];
    const monster = await pool.query(
      `SELECT id FROM monster_types WHERE rarity = $1 AND evolution_stage = 1 ORDER BY random() LIMIT 1`,
      [rarity]
    );

    if (monster.rows.length === 0) return res.json({ obtained: false });

    await pool.query(
      'INSERT INTO player_eggs (player_id, tier, monster_type_id, distance_required) VALUES ($1,$2,$3,$4)',
      [req.player.id, tier, monster.rows[0].id, config.distance]
    );

    res.json({ obtained: true, tier, distance_required: config.distance });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Update walking distance (called from client GPS tracking)
router.post('/walk', auth, async (req, res) => {
  try {
    const { distance } = req.body; // meters walked since last update
    if (!distance || distance <= 0) return res.json({ updated: false });

    // Cap at 100m per update to prevent cheating
    const cappedDist = Math.min(distance, 100);

    // Update all active eggs
    await pool.query(
      `UPDATE player_eggs SET distance_walked = distance_walked + $1
       WHERE player_id = $2 AND hatched = FALSE`,
      [cappedDist, req.player.id]
    );

    // Check for hatched eggs
    const hatched = await pool.query(
      `SELECT pe.id, pe.tier, mt.name_vn, mt.rarity
       FROM player_eggs pe JOIN monster_types mt ON pe.monster_type_id = mt.id
       WHERE pe.player_id = $1 AND pe.hatched = FALSE AND pe.distance_walked >= pe.distance_required`,
      [req.player.id]
    );

    const hatchedResults = [];
    for (const egg of hatched.rows) {
      // Hatch: create monster
      const eggData = await pool.query('SELECT * FROM player_eggs WHERE id = $1', [egg.id]);
      const e = eggData.rows[0];
      const mt = await pool.query('SELECT * FROM monster_types WHERE id = $1', [e.monster_type_id]);
      const m = mt.rows[0];

      const variation = () => 0.9 + Math.random() * 0.2;
      // Egg monsters get +10% stats bonus
      const eggBonus = 1.1;

      await pool.query(
        `INSERT INTO player_monsters (player_id, monster_type_id, hp, attack, defense, speed, level)
         VALUES ($1,$2,$3,$4,$5,$6, $7)`,
        [req.player.id, m.id,
         Math.floor(m.base_hp * variation() * eggBonus),
         Math.floor(m.base_attack * variation() * eggBonus),
         Math.floor(m.base_defense * variation() * eggBonus),
         Math.floor(m.base_speed * variation() * eggBonus),
         Math.max(1, Math.floor(e.tier / 2)),
        ]
      );

      await pool.query('UPDATE player_eggs SET hatched = TRUE, hatched_at = NOW() WHERE id = $1', [egg.id]);

      const xp = { 2: 100, 5: 250, 10: 500 }[e.tier] || 100;
      await pool.query('UPDATE players SET experience = experience + $1, total_catches = total_catches + 1, level = GREATEST(1, (experience + $1) / 100 + 1) WHERE id = $2', [xp, req.player.id]);

      hatchedResults.push({ name_vn: m.name_vn, rarity: m.rarity, tier: e.tier, xp });
    }

    res.json({ updated: true, distance_added: cappedDist, hatched: hatchedResults });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
