const router = require('express').Router();
const pool = require('../db/pool');

// Get active events
router.get('/active', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT * FROM events WHERE is_active = TRUE AND start_date <= NOW() AND end_date >= NOW() ORDER BY start_date`
    );
    res.json(result.rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Get all events (including upcoming)
router.get('/all', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT *,
        CASE WHEN start_date <= NOW() AND end_date >= NOW() THEN 'active'
             WHEN start_date > NOW() THEN 'upcoming'
             ELSE 'ended' END as status
       FROM events WHERE is_active = TRUE ORDER BY start_date`
    );
    res.json(result.rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
