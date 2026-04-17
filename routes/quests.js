const router = require('express').Router();
const pool = require('../db/pool');
const auth = require('../middleware/auth');

// Get player's active quests (auto-assign if none)
router.get('/active', auth, async (req, res) => {
  try {
    // Check if player has active quests today
    let quests = await pool.query(
      `SELECT pq.*, q.name_vn, q.description, q.type, q.category, q.target_value,
              q.reward_gold, q.reward_xp, q.reward_pokeballs, q.icon, q.difficulty
       FROM player_quests pq JOIN quests q ON pq.quest_id = q.id
       WHERE pq.player_id = $1 AND pq.claimed = FALSE
       AND pq.assigned_at > NOW() - INTERVAL '1 day'
       ORDER BY q.type, q.difficulty`,
      [req.player.id]
    );

    // Auto-assign quests if none
    if (quests.rows.length === 0) {
      // Pick 3 random daily + 2 random weekly
      const dailies = await pool.query(
        `SELECT id FROM quests WHERE type = 'daily' ORDER BY random() LIMIT 3`
      );
      const weeklies = await pool.query(
        `SELECT id FROM quests WHERE type = 'weekly' ORDER BY random() LIMIT 2`
      );

      for (const q of [...dailies.rows, ...weeklies.rows]) {
        await pool.query(
          'INSERT INTO player_quests (player_id, quest_id) VALUES ($1, $2)',
          [req.player.id, q.id]
        );
      }

      quests = await pool.query(
        `SELECT pq.*, q.name_vn, q.description, q.type, q.category, q.target_value,
                q.reward_gold, q.reward_xp, q.reward_pokeballs, q.icon, q.difficulty
         FROM player_quests pq JOIN quests q ON pq.quest_id = q.id
         WHERE pq.player_id = $1 AND pq.claimed = FALSE
         ORDER BY q.type, q.difficulty`,
        [req.player.id]
      );
    }

    res.json(quests.rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Update quest progress (called internally after actions)
router.post('/progress', auth, async (req, res) => {
  try {
    const { category, amount = 1 } = req.body;
    if (!category) return res.status(400).json({ error: 'category required' });

    // Find matching active quests
    const quests = await pool.query(
      `SELECT pq.id, pq.progress, q.target_value, q.name_vn
       FROM player_quests pq JOIN quests q ON pq.quest_id = q.id
       WHERE pq.player_id = $1 AND pq.completed = FALSE AND q.category = $2`,
      [req.player.id, category]
    );

    const completed = [];
    for (const q of quests.rows) {
      const newProgress = q.progress + amount;
      const isComplete = newProgress >= q.target_value;

      await pool.query(
        'UPDATE player_quests SET progress = $1, completed = $2, completed_at = CASE WHEN $2 THEN NOW() ELSE NULL END WHERE id = $3',
        [newProgress, isComplete, q.id]
      );

      if (isComplete) completed.push(q.name_vn);
    }

    res.json({ updated: quests.rows.length, completed });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Claim quest reward
router.post('/claim/:questId', auth, async (req, res) => {
  try {
    const pq = await pool.query(
      `SELECT pq.*, q.reward_gold, q.reward_xp, q.reward_pokeballs, q.reward_item_id, q.reward_item_qty, q.name_vn
       FROM player_quests pq JOIN quests q ON pq.quest_id = q.id
       WHERE pq.id = $1 AND pq.player_id = $2 AND pq.completed = TRUE AND pq.claimed = FALSE`,
      [req.params.questId, req.player.id]
    );

    if (pq.rows.length === 0) return res.status(400).json({ error: 'Quest not claimable' });
    const quest = pq.rows[0];

    // Give rewards
    await pool.query(
      'UPDATE players SET gold = gold + $1, experience = experience + $2, pokeballs = pokeballs + $3, level = GREATEST(1, (experience + $2) / 100 + 1) WHERE id = $4',
      [quest.reward_gold, quest.reward_xp, quest.reward_pokeballs, req.player.id]
    );

    // Give item reward if any
    if (quest.reward_item_id && quest.reward_item_qty > 0) {
      const existing = await pool.query(
        'SELECT id FROM player_items WHERE player_id = $1 AND item_type_id = $2',
        [req.player.id, quest.reward_item_id]
      );
      if (existing.rows.length > 0) {
        await pool.query('UPDATE player_items SET quantity = quantity + $1 WHERE id = $2',
          [quest.reward_item_qty, existing.rows[0].id]);
      } else {
        await pool.query('INSERT INTO player_items (player_id, item_type_id, quantity) VALUES ($1,$2,$3)',
          [req.player.id, quest.reward_item_id, quest.reward_item_qty]);
      }
    }

    await pool.query('UPDATE player_quests SET claimed = TRUE WHERE id = $1', [quest.id]);

    const updated = await pool.query('SELECT gold, pokeballs FROM players WHERE id = $1', [req.player.id]);

    res.json({
      claimed: true,
      quest_name: quest.name_vn,
      reward_gold: quest.reward_gold,
      reward_xp: quest.reward_xp,
      reward_pokeballs: quest.reward_pokeballs,
      gold: updated.rows[0].gold,
      pokeballs: updated.rows[0].pokeballs,
    });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
