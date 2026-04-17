const router = require('express').Router();
const pool = require('../db/pool');
const auth = require('../middleware/auth');

// Start breeding
router.post('/start', auth, async (req, res) => {
  try {
    const { parent1_id, parent2_id } = req.body;
    if (!parent1_id || !parent2_id) return res.status(400).json({ error: 'Can 2 quai vat' });
    if (parent1_id === parent2_id) return res.status(400).json({ error: 'Khong the ghep cung 1 con' });

    // Check active breeding
    const active = await pool.query(
      'SELECT id FROM breeding WHERE player_id = $1 AND collected = FALSE', [req.player.id]
    );
    if (active.rows.length > 0) return res.status(400).json({ error: 'Dang co 1 trung chua thu hoach!' });

    // Verify ownership
    const p1 = await pool.query(
      'SELECT pm.*, mt.type, mt.rarity FROM player_monsters pm JOIN monster_types mt ON pm.monster_type_id = mt.id WHERE pm.id = $1 AND pm.player_id = $2',
      [parent1_id, req.player.id]
    );
    const p2 = await pool.query(
      'SELECT pm.*, mt.type, mt.rarity FROM player_monsters pm JOIN monster_types mt ON pm.monster_type_id = mt.id WHERE pm.id = $1 AND pm.player_id = $2',
      [parent2_id, req.player.id]
    );
    if (p1.rows.length === 0 || p2.rows.length === 0)
      return res.status(404).json({ error: 'Quai vat khong tim thay' });

    // Result: random base monster of parent's type, prefer same type
    const preferType = Math.random() < 0.6 ? p1.rows[0].type : p2.rows[0].type;
    const resultMon = await pool.query(
      `SELECT id FROM monster_types WHERE type = $1 AND evolution_stage = 1 ORDER BY random() LIMIT 1`,
      [preferType]
    );

    if (resultMon.rows.length === 0) return res.status(400).json({ error: 'Khong the lai tao' });

    // Breeding time: 2-6 hours based on rarity
    const hours = { common: 2, uncommon: 3, rare: 4, legendary: 6 }[p1.rows[0].rarity] || 3;
    const isShiny = Math.random() < 0.01; // 1% shiny from breeding

    await pool.query(
      `INSERT INTO breeding (player_id, parent1_id, parent2_id, result_monster_type_id, ready_at, result_is_shiny)
       VALUES ($1,$2,$3,$4, NOW() + INTERVAL '${hours} hours', $5)`,
      [req.player.id, parent1_id, parent2_id, resultMon.rows[0].id, isShiny]
    );

    res.json({ success: true, ready_in_hours: hours, message: `Trung se no sau ${hours} gio!` });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Check breeding status
router.get('/status', auth, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT b.*, mt.name_vn, mt.type, mt.rarity,
              p1mt.name_vn as parent1_name, p2mt.name_vn as parent2_name,
              EXTRACT(EPOCH FROM (b.ready_at - NOW())) as seconds_remaining
       FROM breeding b
       JOIN monster_types mt ON b.result_monster_type_id = mt.id
       JOIN player_monsters pm1 ON b.parent1_id = pm1.id
       JOIN monster_types p1mt ON pm1.monster_type_id = p1mt.id
       JOIN player_monsters pm2 ON b.parent2_id = pm2.id
       JOIN monster_types p2mt ON pm2.monster_type_id = p2mt.id
       WHERE b.player_id = $1 AND b.collected = FALSE
       ORDER BY b.started_at DESC LIMIT 1`,
      [req.player.id]
    );

    if (result.rows.length === 0) return res.json({ active: false });

    const b = result.rows[0];
    res.json({
      active: true,
      ready: b.seconds_remaining <= 0,
      seconds_remaining: Math.max(0, Math.floor(b.seconds_remaining)),
      parent1_name: b.parent1_name,
      parent2_name: b.parent2_name,
      result_type: b.type,
      id: b.id,
    });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Collect hatched breeding result
router.post('/collect/:breedingId', auth, async (req, res) => {
  try {
    const b = await pool.query(
      `SELECT b.*, mt.* FROM breeding b JOIN monster_types mt ON b.result_monster_type_id = mt.id
       WHERE b.id = $1 AND b.player_id = $2 AND b.collected = FALSE AND b.ready_at <= NOW()`,
      [req.params.breedingId, req.player.id]
    );

    if (b.rows.length === 0) return res.status(400).json({ error: 'Trung chua san sang!' });
    const data = b.rows[0];

    // Get parent stats for inheritance
    const p1 = await pool.query('SELECT * FROM player_monsters WHERE id = $1', [data.parent1_id]);
    const p2 = await pool.query('SELECT * FROM player_monsters WHERE id = $1', [data.parent2_id]);
    const par1 = p1.rows[0], par2 = p2.rows[0];

    // Inherit best stats from parents + base stats, with some randomness
    const inheritStat = (base, s1, s2) => {
      const parentAvg = (Math.max(s1, s2) + base) / 2;
      return Math.floor(parentAvg * (0.9 + Math.random() * 0.2));
    };

    const shinyBonus = data.result_is_shiny ? 1.1 : 1.0;

    const newMon = await pool.query(
      `INSERT INTO player_monsters (player_id, monster_type_id, hp, attack, defense, speed, level, is_shiny)
       VALUES ($1,$2,$3,$4,$5,$6,1,$7) RETURNING *`,
      [req.player.id, data.result_monster_type_id,
       Math.floor(inheritStat(data.base_hp, par1.hp, par2.hp) * shinyBonus),
       Math.floor(inheritStat(data.base_attack, par1.attack, par2.attack) * shinyBonus),
       Math.floor(inheritStat(data.base_defense, par1.defense, par2.defense) * shinyBonus),
       Math.floor(inheritStat(data.base_speed, par1.speed, par2.speed) * shinyBonus),
       data.result_is_shiny]
    );

    await pool.query('UPDATE breeding SET collected = TRUE WHERE id = $1', [data.id]);
    await pool.query('UPDATE players SET total_catches = total_catches + 1 WHERE id = $1', [req.player.id]);

    res.json({
      success: true,
      monster: { name_vn: data.name_vn, type: data.type, rarity: data.rarity, is_shiny: data.result_is_shiny },
      stats: newMon.rows[0],
    });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
