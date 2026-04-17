const router = require('express').Router();
const pool = require('../db/pool');
const auth = require('../middleware/auth');

// Check if a player's monster can evolve
router.get('/check/:monsterId', auth, async (req, res) => {
  try {
    const { monsterId } = req.params;

    const pm = await pool.query(
      `SELECT pm.*, mt.name, mt.name_vn, mt.type
       FROM player_monsters pm
       JOIN monster_types mt ON pm.monster_type_id = mt.id
       WHERE pm.id = $1 AND pm.player_id = $2`,
      [monsterId, req.player.id]
    );
    if (pm.rows.length === 0) return res.status(404).json({ error: 'Monster not found' });

    const monster = pm.rows[0];

    // Find evolution target
    const evo = await pool.query(
      `SELECT * FROM monster_types WHERE evolves_from = $1 AND evolve_level <= $2`,
      [monster.monster_type_id, monster.level]
    );

    if (evo.rows.length === 0) {
      // Check if there IS an evolution but level not reached
      const futureEvo = await pool.query(
        'SELECT name_vn, evolve_level FROM monster_types WHERE evolves_from = $1',
        [monster.monster_type_id]
      );
      if (futureEvo.rows.length > 0) {
        return res.json({
          can_evolve: false,
          current_level: monster.level,
          evolve_level: futureEvo.rows[0].evolve_level,
          evolves_to: futureEvo.rows[0].name_vn,
        });
      }
      return res.json({ can_evolve: false, message: 'Quai vat nay khong the tien hoa' });
    }

    const target = evo.rows[0];
    res.json({
      can_evolve: true,
      current: { name: monster.name, name_vn: monster.name_vn },
      evolves_to: {
        id: target.id,
        name: target.name,
        name_vn: target.name_vn,
        type: target.type,
        rarity: target.rarity,
        base_hp: target.base_hp,
        base_attack: target.base_attack,
        base_defense: target.base_defense,
        base_speed: target.base_speed,
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Evolve a monster!
router.post('/evolve/:monsterId', auth, async (req, res) => {
  try {
    const { monsterId } = req.params;

    const pm = await pool.query(
      `SELECT pm.*, mt.name_vn as current_name_vn
       FROM player_monsters pm
       JOIN monster_types mt ON pm.monster_type_id = mt.id
       WHERE pm.id = $1 AND pm.player_id = $2`,
      [monsterId, req.player.id]
    );
    if (pm.rows.length === 0) return res.status(404).json({ error: 'Monster not found' });

    const monster = pm.rows[0];

    // Find evolution
    const evo = await pool.query(
      'SELECT * FROM monster_types WHERE evolves_from = $1 AND evolve_level <= $2',
      [monster.monster_type_id, monster.level]
    );
    if (evo.rows.length === 0) return res.status(400).json({ error: 'Chua du dieu kien tien hoa!' });

    const target = evo.rows[0];

    // Calculate stat boost: keep current stats + difference between evolved base and original base
    const origBase = await pool.query('SELECT * FROM monster_types WHERE id = $1', [monster.monster_type_id]);
    const orig = origBase.rows[0];

    const newHp = monster.hp + (target.base_hp - orig.base_hp);
    const newAtk = monster.attack + (target.base_attack - orig.base_attack);
    const newDef = monster.defense + (target.base_defense - orig.base_defense);
    const newSpd = monster.speed + (target.base_speed - orig.base_speed);

    // Update monster type and stats
    await pool.query(
      `UPDATE player_monsters SET
        monster_type_id = $1, hp = $2, attack = $3, defense = $4, speed = $5
       WHERE id = $6`,
      [target.id, newHp, newAtk, newDef, newSpd, monsterId]
    );

    // Learn new moves available at current level for new type
    const newMoves = await pool.query(
      `SELECT mm.move_id, m.pp FROM monster_moves mm
       JOIN moves m ON m.id = mm.move_id
       WHERE mm.monster_type_id = $1 AND mm.learn_level <= $2
       AND mm.move_id NOT IN (SELECT move_id FROM player_monster_moves WHERE player_monster_id = $3)
       ORDER BY mm.learn_level DESC LIMIT 1`,
      [target.id, monster.level, monsterId]
    );

    if (newMoves.rows.length > 0) {
      // Find empty slot or replace lowest slot
      const slots = await pool.query(
        'SELECT slot FROM player_monster_moves WHERE player_monster_id = $1 ORDER BY slot',
        [monsterId]
      );
      const usedSlots = slots.rows.map(r => r.slot);
      let targetSlot = [1, 2, 3, 4].find(s => !usedSlots.includes(s));
      if (!targetSlot) targetSlot = 4; // Replace slot 4

      await pool.query(
        `INSERT INTO player_monster_moves (player_monster_id, move_id, slot, current_pp)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (player_monster_id, slot) DO UPDATE SET move_id = $2, current_pp = $4`,
        [monsterId, newMoves.rows[0].move_id, targetSlot, newMoves.rows[0].pp]
      );
    }

    // Give XP bonus
    const xpBonus = 200;
    await pool.query('UPDATE players SET experience = experience + $1, level = GREATEST(1, (experience + $1) / 100 + 1) WHERE id = $2', [xpBonus, req.player.id]);

    res.json({
      success: true,
      evolved_from: monster.current_name_vn,
      evolved_to: target.name_vn,
      new_type: target.type,
      new_rarity: target.rarity,
      stats: { hp: newHp, attack: newAtk, defense: newDef, speed: newSpd },
      xp_bonus: xpBonus,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get evolution tree for pokedex
router.get('/tree', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT mt.id, mt.name, mt.name_vn, mt.type, mt.rarity, mt.evolve_level, mt.evolution_stage,
              base.name_vn as base_name_vn, base.id as base_id
       FROM monster_types mt
       LEFT JOIN monster_types base ON mt.evolves_from = base.id
       WHERE mt.evolves_from IS NOT NULL
       ORDER BY mt.evolve_level`
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
