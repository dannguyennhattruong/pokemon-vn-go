const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../db/pool');

// Register
router.post('/register', async (req, res) => {
  try {
    const { username, email, password } = req.body;
    const passwordHash = await bcrypt.hash(password, 10);

    const result = await pool.query(
      'INSERT INTO players (username, email, password_hash) VALUES ($1, $2, $3) RETURNING id, username, email, level, experience, pokeballs',
      [username, email, passwordHash]
    );

    const player = result.rows[0];
    const token = jwt.sign({ id: player.id, username: player.username }, process.env.JWT_SECRET, { expiresIn: '7d' });

    res.status(201).json({ player, token });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(400).json({ error: 'Username or email already exists' });
    }
    res.status(500).json({ error: err.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const result = await pool.query('SELECT * FROM players WHERE username = $1', [username]);

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const player = result.rows[0];
    const valid = await bcrypt.compare(password, player.password_hash);
    if (!valid) return res.status(401).json({ error: 'Invalid credentials' });

    const token = jwt.sign({ id: player.id, username: player.username }, process.env.JWT_SECRET, { expiresIn: '7d' });

    res.json({
      player: { id: player.id, username: player.username, level: player.level, experience: player.experience, pokeballs: player.pokeballs, gold: player.gold, daily_streak: player.daily_streak },
      token,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
