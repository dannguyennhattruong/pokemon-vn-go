const router = require('express').Router();
const pool = require('../db/pool');
const auth = require('../middleware/auth');

// Daily login rewards table
const DAILY_REWARDS = [
  { day: 1, gold: 100, pokeballs: 5,  items: [], label: 'Ngay 1' },
  { day: 2, gold: 150, pokeballs: 5,  items: [], label: 'Ngay 2' },
  { day: 3, gold: 200, pokeballs: 10, items: [{ id: 1, qty: 2 }], label: 'Ngay 3 - Bonus Thuoc!' },
  { day: 4, gold: 250, pokeballs: 10, items: [], label: 'Ngay 4' },
  { day: 5, gold: 300, pokeballs: 15, items: [{ id: 5, qty: 1 }], label: 'Ngay 5 - Bonus Da!' },
  { day: 6, gold: 400, pokeballs: 15, items: [{ id: 14, qty: 1 }], label: 'Ngay 6 - Bonus Huong!' },
  { day: 7, gold: 1000, pokeballs: 30, items: [{ id: 13, qty: 1 }, { id: 9, qty: 1 }], label: 'Ngay 7 - THUONG LON!' },
];

// Check & claim daily reward
router.post('/claim', auth, async (req, res) => {
  try {
    // Check if already claimed today
    const today = new Date().toISOString().split('T')[0];
    const alreadyClaimed = await pool.query(
      'SELECT * FROM daily_logins WHERE player_id = $1 AND login_date = $2',
      [req.player.id, today]
    );

    if (alreadyClaimed.rows.length > 0) {
      return res.json({ already_claimed: true, message: 'Ban da nhan thuong hom nay roi!' });
    }

    // Calculate streak
    const player = await pool.query('SELECT daily_streak, last_daily FROM players WHERE id = $1', [req.player.id]);
    let streak = player.rows[0].daily_streak || 0;
    const lastDaily = player.rows[0].last_daily;

    if (lastDaily) {
      const lastDate = new Date(lastDaily).toISOString().split('T')[0];
      const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

      if (lastDate === yesterday) {
        streak = Math.min(streak + 1, 7); // Max 7 day streak
      } else if (lastDate !== today) {
        streak = 1; // Reset streak
      }
    } else {
      streak = 1;
    }

    const reward = DAILY_REWARDS[(streak - 1) % 7];

    // Give gold & pokeballs
    await pool.query(
      'UPDATE players SET gold = gold + $1, pokeballs = pokeballs + $2, daily_streak = $3, last_daily = NOW() WHERE id = $4',
      [reward.gold, reward.pokeballs, streak, req.player.id]
    );

    // Give bonus items
    for (const item of reward.items) {
      const existing = await pool.query(
        'SELECT id FROM player_items WHERE player_id = $1 AND item_type_id = $2',
        [req.player.id, item.id]
      );
      if (existing.rows.length > 0) {
        await pool.query('UPDATE player_items SET quantity = quantity + $1 WHERE id = $2',
          [item.qty, existing.rows[0].id]);
      } else {
        await pool.query('INSERT INTO player_items (player_id, item_type_id, quantity) VALUES ($1, $2, $3)',
          [req.player.id, item.id, item.qty]);
      }
    }

    // Log
    await pool.query(
      'INSERT INTO daily_logins (player_id, login_date, streak, gold_earned) VALUES ($1, $2, $3, $4)',
      [req.player.id, today, streak, reward.gold]
    );

    await pool.query(
      'INSERT INTO transactions (player_id, type, amount, description) VALUES ($1, $2, $3, $4)',
      [req.player.id, 'earn_daily', reward.gold, `Thuong dang nhap ngay ${streak}`]
    );

    const updated = await pool.query('SELECT gold, pokeballs FROM players WHERE id = $1', [req.player.id]);

    // Get item names for display
    let itemNames = [];
    for (const item of reward.items) {
      const it = await pool.query('SELECT name_vn, icon FROM item_types WHERE id = $1', [item.id]);
      if (it.rows.length > 0) itemNames.push(`${it.rows[0].icon} ${item.qty}x ${it.rows[0].name_vn}`);
    }

    res.json({
      claimed: true,
      streak,
      reward: {
        gold: reward.gold,
        pokeballs: reward.pokeballs,
        items: itemNames,
        label: reward.label,
      },
      gold: updated.rows[0].gold,
      pokeballs: updated.rows[0].pokeballs,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get daily status (streak info, rewards preview)
router.get('/status', auth, async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const claimed = await pool.query(
      'SELECT * FROM daily_logins WHERE player_id = $1 AND login_date = $2',
      [req.player.id, today]
    );

    const player = await pool.query('SELECT daily_streak, last_daily FROM players WHERE id = $1', [req.player.id]);
    const streak = player.rows[0].daily_streak || 0;

    res.json({
      claimed_today: claimed.rows.length > 0,
      streak,
      rewards: DAILY_REWARDS,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
