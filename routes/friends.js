const router = require('express').Router();
const pool = require('../db/pool');
const auth = require('../middleware/auth');

// Get my friend code + share link
router.get('/code', auth, async (req, res) => {
  try {
    const result = await pool.query('SELECT friend_code, username FROM players WHERE id = $1', [req.player.id]);
    res.json({
      friend_code: result.rows[0].friend_code,
      username: result.rows[0].username,
      share_link: `https://t.me/pokemon_vn_go_bot?start=friend_${result.rows[0].friend_code}`,
    });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Add friend by code OR username
router.post('/add', auth, async (req, res) => {
  try {
    const { friend_code, username } = req.body;
    if (!friend_code && !username) return res.status(400).json({ error: 'Nhap ma ban be hoac username' });

    let friend;
    if (username) {
      friend = await pool.query(
        'SELECT id, username FROM players WHERE LOWER(username) = LOWER($1)', [username.trim()]
      );
    } else {
      friend = await pool.query(
        'SELECT id, username FROM players WHERE friend_code = $1', [friend_code.toUpperCase().trim()]
      );
    }

    if (friend.rows.length === 0) return res.status(404).json({ error: 'Khong tim thay nguoi choi' });
    if (friend.rows[0].id === req.player.id) return res.status(400).json({ error: 'Khong the them chinh minh' });

    // Check existing
    const existing = await pool.query(
      'SELECT * FROM friendships WHERE (player1_id = $1 AND player2_id = $2) OR (player1_id = $2 AND player2_id = $1)',
      [req.player.id, friend.rows[0].id]
    );
    if (existing.rows.length > 0) return res.status(400).json({ error: 'Da la ban be roi!' });

    await pool.query(
      'INSERT INTO friendships (player1_id, player2_id, status) VALUES ($1, $2, $3)',
      [req.player.id, friend.rows[0].id, 'accepted']
    );

    res.json({ success: true, friend: friend.rows[0].username });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Remove friend
router.delete('/remove/:friendId', auth, async (req, res) => {
  try {
    await pool.query(
      'DELETE FROM friendships WHERE (player1_id = $1 AND player2_id = $2) OR (player1_id = $2 AND player2_id = $1)',
      [req.player.id, req.params.friendId]
    );
    res.json({ success: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Get friends list with online status + location
router.get('/list', auth, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT p.id, p.username, p.level, p.total_catches, p.total_battles_won,
              p.is_online,
              p.last_seen,
              CASE WHEN p.share_location AND p.is_online THEN ST_X(p.last_location::geometry) END as lng,
              CASE WHEN p.share_location AND p.is_online THEN ST_Y(p.last_location::geometry) END as lat,
              f.created_at as friends_since
       FROM friendships f
       JOIN players p ON (
         CASE WHEN f.player1_id = $1 THEN f.player2_id ELSE f.player1_id END = p.id
       )
       WHERE (f.player1_id = $1 OR f.player2_id = $1) AND f.status = 'accepted'
       ORDER BY p.is_online DESC, p.last_seen DESC`,
      [req.player.id]
    );
    res.json(result.rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Update my online status + location (called periodically by client)
router.post('/heartbeat', auth, async (req, res) => {
  try {
    const { lat, lng } = req.body;
    let locationSql = '';
    let params = [req.player.id];

    if (lat && lng) {
      locationSql = `, last_location = ST_GeogFromText($2)`;
      params = [req.player.id, `POINT(${lng} ${lat})`];
    }

    await pool.query(
      `UPDATE players SET is_online = TRUE, last_seen = NOW()${locationSql} WHERE id = $1`,
      params
    );

    res.json({ ok: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Go offline
router.post('/offline', auth, async (req, res) => {
  try {
    await pool.query('UPDATE players SET is_online = FALSE WHERE id = $1', [req.player.id]);
    res.json({ ok: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Toggle location sharing
router.post('/toggle-location', auth, async (req, res) => {
  try {
    const result = await pool.query(
      'UPDATE players SET share_location = NOT share_location WHERE id = $1 RETURNING share_location',
      [req.player.id]
    );
    res.json({ share_location: result.rows[0].share_location });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Trade routes (keep existing)
router.post('/trade/offer', auth, async (req, res) => {
  try {
    const { to_player_id, my_monster_id, want_monster_id } = req.body;
    if (!to_player_id || !my_monster_id || !want_monster_id)
      return res.status(400).json({ error: 'Thieu thong tin trade' });

    const friend = await pool.query(
      `SELECT id FROM friendships
       WHERE ((player1_id = $1 AND player2_id = $2) OR (player1_id = $2 AND player2_id = $1))
       AND status = 'accepted'`,
      [req.player.id, to_player_id]
    );
    if (friend.rows.length === 0) return res.status(400).json({ error: 'Chua phai ban be!' });

    const myMon = await pool.query('SELECT id FROM player_monsters WHERE id = $1 AND player_id = $2', [my_monster_id, req.player.id]);
    const theirMon = await pool.query('SELECT id FROM player_monsters WHERE id = $1 AND player_id = $2', [want_monster_id, to_player_id]);
    if (myMon.rows.length === 0 || theirMon.rows.length === 0)
      return res.status(400).json({ error: 'Quai vat khong hop le' });

    await pool.query(
      'INSERT INTO trades (from_player_id, to_player_id, from_monster_id, to_monster_id) VALUES ($1,$2,$3,$4)',
      [req.player.id, to_player_id, my_monster_id, want_monster_id]
    );
    res.json({ success: true, message: 'Da gui de nghi trao doi!' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/trade/accept/:tradeId', auth, async (req, res) => {
  try {
    const trade = await pool.query(
      'SELECT * FROM trades WHERE id = $1 AND to_player_id = $2 AND status = $3',
      [req.params.tradeId, req.player.id, 'pending']
    );
    if (trade.rows.length === 0) return res.status(404).json({ error: 'Trade not found' });
    const t = trade.rows[0];

    await pool.query('UPDATE player_monsters SET player_id = $1 WHERE id = $2', [t.to_player_id, t.from_monster_id]);
    await pool.query('UPDATE player_monsters SET player_id = $1 WHERE id = $2', [t.from_player_id, t.to_monster_id]);
    await pool.query('UPDATE trades SET status = $1 WHERE id = $2', ['accepted', t.id]);
    res.json({ success: true, message: 'Trao doi thanh cong!' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.get('/trade/pending', auth, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT t.*,
              p1.username as from_username,
              mt1.name_vn as from_monster, mt1.rarity as from_rarity,
              mt2.name_vn as to_monster, mt2.rarity as to_rarity
       FROM trades t
       JOIN players p1 ON t.from_player_id = p1.id
       JOIN player_monsters pm1 ON t.from_monster_id = pm1.id
       JOIN monster_types mt1 ON pm1.monster_type_id = mt1.id
       JOIN player_monsters pm2 ON t.to_monster_id = pm2.id
       JOIN monster_types mt2 ON pm2.monster_type_id = mt2.id
       WHERE t.to_player_id = $1 AND t.status = 'pending'`,
      [req.player.id]
    );
    res.json(result.rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
