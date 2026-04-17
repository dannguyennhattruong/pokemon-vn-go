const router = require('express').Router();
const pool = require('../db/pool');
const auth = require('../middleware/auth');

// Get leaderboard
router.get('/:category', async (req, res) => {
  try {
    const { category } = req.params;
    let orderBy;

    switch (category) {
      case 'level': orderBy = 'level DESC, experience DESC'; break;
      case 'catches': orderBy = 'total_catches DESC'; break;
      case 'battles': orderBy = 'total_battles_won DESC'; break;
      case 'badges': orderBy = 'total_badges DESC'; break;
      case 'gold': orderBy = 'gold DESC'; break;
      default: orderBy = 'level DESC, experience DESC';
    }

    const result = await pool.query(
      `SELECT id, username, level, experience, total_catches, total_battles_won, total_badges, gold
       FROM players ORDER BY ${orderBy} LIMIT 50`
    );

    res.json(result.rows.map((p, i) => ({ rank: i + 1, ...p })));
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Get my rank
router.get('/my/rank', auth, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT COUNT(*) + 1 as rank FROM players WHERE level > (SELECT level FROM players WHERE id = $1)`,
      [req.player.id]
    );
    res.json({ rank: parseInt(result.rows[0].rank) });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
