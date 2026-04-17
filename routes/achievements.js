const router = require('express').Router();
const pool = require('../db/pool');
const auth = require('../middleware/auth');

// Get all achievements with player progress
router.get('/all', auth, async (req, res) => {
  try {
    const player = await pool.query(
      'SELECT level, total_catches, total_battles_won, total_badges, gold, total_evolves, total_shinies FROM players WHERE id = $1',
      [req.player.id]
    );
    const p = player.rows[0];

    const achievements = await pool.query('SELECT * FROM achievements ORDER BY category, requirement_value');
    const earned = await pool.query(
      'SELECT achievement_id FROM player_achievements WHERE player_id = $1', [req.player.id]
    );
    const earnedIds = new Set(earned.rows.map(r => r.achievement_id));

    const statMap = {
      total_catches: p.total_catches,
      total_battles: p.total_battles_won,
      total_badges: p.total_badges,
      level: p.level,
      gold: p.gold,
      shiny_count: p.total_shinies,
      evolve_count: p.total_evolves,
    };

    const result = achievements.rows.map(a => ({
      ...a,
      earned: earnedIds.has(a.id),
      current_value: statMap[a.requirement_type] || 0,
      progress: Math.min(100, ((statMap[a.requirement_type] || 0) / a.requirement_value) * 100),
    }));

    res.json(result);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Check and award new achievements (call after actions)
router.post('/check', auth, async (req, res) => {
  try {
    const player = await pool.query(
      'SELECT level, total_catches, total_battles_won, total_badges, gold, total_evolves, total_shinies FROM players WHERE id = $1',
      [req.player.id]
    );
    const p = player.rows[0];

    const statMap = {
      total_catches: p.total_catches,
      total_battles: p.total_battles_won,
      total_badges: p.total_badges,
      level: p.level,
      gold: p.gold,
      shiny_count: p.total_shinies,
      evolve_count: p.total_evolves,
    };

    // Find unearned achievements that are now met
    const unearned = await pool.query(
      `SELECT a.* FROM achievements a
       WHERE a.id NOT IN (SELECT achievement_id FROM player_achievements WHERE player_id = $1)
       ORDER BY a.requirement_value`,
      [req.player.id]
    );

    const newlyEarned = [];
    for (const a of unearned.rows) {
      const currentVal = statMap[a.requirement_type] || 0;
      if (currentVal >= a.requirement_value) {
        await pool.query(
          'INSERT INTO player_achievements (player_id, achievement_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
          [req.player.id, a.id]
        );

        // Give rewards
        if (a.reward_gold > 0 || a.reward_xp > 0) {
          await pool.query(
            'UPDATE players SET gold = gold + $1, experience = experience + $2, level = GREATEST(1, (experience + $2) / 100 + 1) WHERE id = $3',
            [a.reward_gold, a.reward_xp, req.player.id]
          );
        }

        // Set avatar frame if provided
        if (a.frame) {
          await pool.query('UPDATE players SET avatar_frame = $1 WHERE id = $2', [a.frame, req.player.id]);
        }

        newlyEarned.push({
          name_vn: a.name_vn,
          icon: a.icon,
          reward_gold: a.reward_gold,
          reward_xp: a.reward_xp,
          frame: a.frame,
        });
      }
    }

    res.json({ new_achievements: newlyEarned });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
