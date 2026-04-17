const router = require('express').Router();
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const pool = require('../db/pool');

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;

// Validate Telegram initData
function validateTelegramData(initData) {
  if (!BOT_TOKEN) return null;

  const params = new URLSearchParams(initData);
  const hash = params.get('hash');
  params.delete('hash');

  // Sort params
  const dataCheckString = [...params.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}=${v}`)
    .join('\n');

  const secretKey = crypto.createHmac('sha256', 'WebAppData').update(BOT_TOKEN).digest();
  const computedHash = crypto.createHmac('sha256', secretKey).update(dataCheckString).digest('hex');

  if (computedHash !== hash) return null;

  // Parse user
  try {
    const user = JSON.parse(params.get('user'));
    return user;
  } catch {
    return null;
  }
}

// Telegram auto-login/register
router.post('/login', async (req, res) => {
  try {
    const { initData } = req.body;

    // In development, allow mock login
    if (!BOT_TOKEN && initData === 'dev_mode') {
      // Dev fallback
      return res.json({ error: 'Set TELEGRAM_BOT_TOKEN in .env' });
    }

    const tgUser = validateTelegramData(initData);
    if (!tgUser) {
      return res.status(401).json({ error: 'Invalid Telegram data' });
    }

    const telegramId = tgUser.id.toString();
    const username = tgUser.username || tgUser.first_name || `tg_${telegramId}`;
    const displayName = [tgUser.first_name, tgUser.last_name].filter(Boolean).join(' ') || username;

    // Check if player exists by telegram_id
    let player = await pool.query('SELECT * FROM players WHERE username = $1', [`tg_${telegramId}`]);

    if (player.rows.length === 0) {
      // Auto-register
      const bcrypt = require('bcryptjs');
      const passwordHash = await bcrypt.hash(telegramId + '_tma', 10);

      player = await pool.query(
        `INSERT INTO players (username, email, password_hash, friend_code)
         VALUES ($1, $2, $3, $4)
         RETURNING *`,
        [`tg_${telegramId}`, `${telegramId}@telegram.tma`, passwordHash,
         telegramId.slice(-8).padStart(8, '0').toUpperCase()]
      );
    }

    const p = player.rows[0];
    const token = jwt.sign({ id: p.id, username: p.username }, process.env.JWT_SECRET, { expiresIn: '30d' });

    res.json({
      player: {
        id: p.id,
        username: displayName,
        level: p.level,
        experience: p.experience,
        pokeballs: p.pokeballs,
        gold: p.gold,
        daily_streak: p.daily_streak,
      },
      token,
      is_new: player.command === 'INSERT', // true if just registered
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
