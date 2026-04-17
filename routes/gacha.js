const router = require('express').Router();
const pool = require('../db/pool');
const auth = require('../middleware/auth');

const SPIN_COST = 200; // gold per spin
const BOX_COST = 500; // gold per mystery box

// ==========================================
// SPIN WHEEL
// ==========================================
const WHEEL_PRIZES = [
  { type: 'gold', value: 50, label: '50 Gold', icon: '🪙', weight: 25 },
  { type: 'gold', value: 100, label: '100 Gold', icon: '🪙', weight: 20 },
  { type: 'gold', value: 300, label: '300 Gold', icon: '💰', weight: 8 },
  { type: 'gold', value: 1000, label: '1000 Gold!', icon: '💎', weight: 2 },
  { type: 'pokeball', value: 5, label: '5 Pokeball', icon: '🔴', weight: 20 },
  { type: 'pokeball', value: 15, label: '15 Pokeball', icon: '🔴', weight: 8 },
  { type: 'item', value: 1, itemId: 13, label: 'Keo Quy Hiem', icon: '🍬', weight: 5 },
  { type: 'item', value: 1, itemId: 9, label: 'Da Cau Vong', icon: '🌈', weight: 3 },
  { type: 'xp', value: 200, label: '200 XP', icon: '⭐', weight: 15 },
  { type: 'monster', value: 0, label: 'Quai vat ngau nhien!', icon: '🎁', weight: 4 },
];

router.post('/spin', auth, async (req, res) => {
  try {
    const player = await pool.query('SELECT gold, last_free_spin FROM players WHERE id = $1', [req.player.id]);
    const p = player.rows[0];

    // Check free spin (1 per day)
    const today = new Date().toISOString().split('T')[0];
    const lastSpin = p.last_free_spin ? new Date(p.last_free_spin).toISOString().split('T')[0] : null;
    const isFree = lastSpin !== today;

    if (!isFree && p.gold < SPIN_COST) {
      return res.status(400).json({ error: `Khong du gold! Can ${SPIN_COST}G` });
    }

    // Weighted random
    const totalWeight = WHEEL_PRIZES.reduce((s, p) => s + p.weight, 0);
    let roll = Math.random() * totalWeight;
    let prize = WHEEL_PRIZES[0];
    for (const p of WHEEL_PRIZES) {
      roll -= p.weight;
      if (roll <= 0) { prize = p; break; }
    }

    // Deduct cost
    if (!isFree) {
      await pool.query('UPDATE players SET gold = gold - $1 WHERE id = $2', [SPIN_COST, req.player.id]);
    }
    await pool.query('UPDATE players SET last_free_spin = NOW() WHERE id = $1', [req.player.id]);

    // Award prize
    let extraInfo = '';
    switch (prize.type) {
      case 'gold':
        await pool.query('UPDATE players SET gold = gold + $1 WHERE id = $2', [prize.value, req.player.id]);
        break;
      case 'pokeball':
        await pool.query('UPDATE players SET pokeballs = pokeballs + $1 WHERE id = $2', [prize.value, req.player.id]);
        break;
      case 'xp':
        await pool.query('UPDATE players SET experience = experience + $1, level = GREATEST(1, (experience + $1) / 100 + 1) WHERE id = $2', [prize.value, req.player.id]);
        break;
      case 'item':
        const ex = await pool.query('SELECT id FROM player_items WHERE player_id = $1 AND item_type_id = $2', [req.player.id, prize.itemId]);
        if (ex.rows.length > 0) await pool.query('UPDATE player_items SET quantity = quantity + $1 WHERE id = $2', [prize.value, ex.rows[0].id]);
        else await pool.query('INSERT INTO player_items (player_id, item_type_id, quantity) VALUES ($1,$2,$3)', [req.player.id, prize.itemId, prize.value]);
        break;
      case 'monster':
        const mon = await pool.query('SELECT * FROM monster_types WHERE evolution_stage = 1 ORDER BY random() LIMIT 1');
        const m = mon.rows[0];
        const v = () => 0.9 + Math.random() * 0.2;
        await pool.query(
          'INSERT INTO player_monsters (player_id, monster_type_id, hp, attack, defense, speed) VALUES ($1,$2,$3,$4,$5,$6)',
          [req.player.id, m.id, Math.floor(m.base_hp*v()), Math.floor(m.base_attack*v()), Math.floor(m.base_defense*v()), Math.floor(m.base_speed*v())]
        );
        await pool.query(
          'INSERT INTO player_pokedex (player_id, monster_type_id, times_caught) VALUES ($1,$2,1) ON CONFLICT (player_id, monster_type_id) DO UPDATE SET times_caught = player_pokedex.times_caught + 1',
          [req.player.id, m.id]
        );
        extraInfo = m.name_vn;
        prize = { ...prize, label: m.name_vn + '!', monsterName: m.name, monsterType: m.type, rarity: m.rarity };
        break;
    }

    const updated = await pool.query('SELECT gold, pokeballs FROM players WHERE id = $1', [req.player.id]);

    res.json({
      prize,
      prize_index: WHEEL_PRIZES.indexOf(prize) >= 0 ? WHEEL_PRIZES.indexOf(prize) : Math.floor(Math.random() * WHEEL_PRIZES.length),
      was_free: isFree,
      gold: updated.rows[0].gold,
      pokeballs: updated.rows[0].pokeballs,
      all_prizes: WHEEL_PRIZES,
    });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ==========================================
// MYSTERY BOX
// ==========================================
router.post('/mystery-box', auth, async (req, res) => {
  try {
    const player = await pool.query('SELECT gold, last_free_box FROM players WHERE id = $1', [req.player.id]);
    const p = player.rows[0];

    const today = new Date().toISOString().split('T')[0];
    const lastBox = p.last_free_box ? new Date(p.last_free_box).toISOString().split('T')[0] : null;
    const isFree = lastBox !== today;

    if (!isFree && p.gold < BOX_COST) {
      return res.status(400).json({ error: `Khong du gold! Can ${BOX_COST}G` });
    }

    if (!isFree) await pool.query('UPDATE players SET gold = gold - $1 WHERE id = $2', [BOX_COST, req.player.id]);
    await pool.query('UPDATE players SET last_free_box = NOW() WHERE id = $1', [req.player.id]);

    // 3 random rewards
    const rewards = [];
    for (let i = 0; i < 3; i++) {
      const roll = Math.random();
      if (roll < 0.3) {
        const gold = [50, 100, 150, 200, 500][Math.floor(Math.random() * 5)];
        await pool.query('UPDATE players SET gold = gold + $1 WHERE id = $2', [gold, req.player.id]);
        rewards.push({ type: 'gold', value: gold, icon: '🪙', label: `${gold} Gold` });
      } else if (roll < 0.5) {
        const balls = [5, 10, 15][Math.floor(Math.random() * 3)];
        await pool.query('UPDATE players SET pokeballs = pokeballs + $1 WHERE id = $2', [balls, req.player.id]);
        rewards.push({ type: 'pokeball', value: balls, icon: '🔴', label: `${balls} Pokeball` });
      } else if (roll < 0.7) {
        const xp = [100, 200, 300][Math.floor(Math.random() * 3)];
        await pool.query('UPDATE players SET experience = experience + $1, level = GREATEST(1, (experience + $1) / 100 + 1) WHERE id = $2', [xp, req.player.id]);
        rewards.push({ type: 'xp', value: xp, icon: '⭐', label: `${xp} XP` });
      } else if (roll < 0.85) {
        const items = [1, 2, 3, 5, 6, 7, 13, 14];
        const itemId = items[Math.floor(Math.random() * items.length)];
        const itemInfo = await pool.query('SELECT name_vn, icon FROM item_types WHERE id = $1', [itemId]);
        const ex = await pool.query('SELECT id FROM player_items WHERE player_id = $1 AND item_type_id = $2', [req.player.id, itemId]);
        if (ex.rows.length > 0) await pool.query('UPDATE player_items SET quantity = quantity + 1 WHERE id = $1', [ex.rows[0].id]);
        else await pool.query('INSERT INTO player_items (player_id, item_type_id, quantity) VALUES ($1,$2,1)', [req.player.id, itemId]);
        rewards.push({ type: 'item', icon: itemInfo.rows[0]?.icon || '📦', label: itemInfo.rows[0]?.name_vn || 'Item' });
      } else {
        // Random monster!
        const mon = await pool.query('SELECT * FROM monster_types WHERE evolution_stage = 1 ORDER BY random() LIMIT 1');
        const m = mon.rows[0];
        const v = () => 0.9 + Math.random() * 0.2;
        await pool.query(
          'INSERT INTO player_monsters (player_id, monster_type_id, hp, attack, defense, speed) VALUES ($1,$2,$3,$4,$5,$6)',
          [req.player.id, m.id, Math.floor(m.base_hp*v()), Math.floor(m.base_attack*v()), Math.floor(m.base_defense*v()), Math.floor(m.base_speed*v())]
        );
        rewards.push({ type: 'monster', icon: '🎁', label: m.name_vn, rarity: m.rarity, monsterName: m.name, monsterType: m.type });
      }
    }

    const updated = await pool.query('SELECT gold, pokeballs FROM players WHERE id = $1', [req.player.id]);
    res.json({ rewards, was_free: isFree, gold: updated.rows[0].gold, pokeballs: updated.rows[0].pokeballs });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ==========================================
// COLLECTION BOOK
// ==========================================
router.get('/collection', auth, async (req, res) => {
  try {
    const all = await pool.query('SELECT id, name, name_vn, type, rarity, region FROM monster_types WHERE evolution_stage = 1 OR evolves_from IS NULL ORDER BY id');
    const caught = await pool.query('SELECT monster_type_id, times_caught, first_caught_at FROM player_pokedex WHERE player_id = $1', [req.player.id]);
    const caughtMap = {};
    caught.rows.forEach(c => { caughtMap[c.monster_type_id] = c; });

    const result = all.rows.map(m => ({
      ...m,
      caught: !!caughtMap[m.id],
      times_caught: caughtMap[m.id]?.times_caught || 0,
      first_caught_at: caughtMap[m.id]?.first_caught_at || null,
    }));

    const totalCaught = result.filter(r => r.caught).length;

    res.json({ monsters: result, total: all.rows.length, caught: totalCaught, percent: Math.round((totalCaught / all.rows.length) * 100) });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ==========================================
// QUIZ
// ==========================================
router.get('/quiz', auth, async (req, res) => {
  try {
    const question = await pool.query('SELECT * FROM quiz_questions ORDER BY random() LIMIT 1');
    if (question.rows.length === 0) return res.status(404).json({ error: 'No questions' });
    const q = question.rows[0];
    // Don't send correct answer to client
    res.json({ id: q.id, question: q.question, answers: { a: q.answer_a, b: q.answer_b, c: q.answer_c, d: q.answer_d }, category: q.category, difficulty: q.difficulty });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/quiz/answer', auth, async (req, res) => {
  try {
    const { question_id, answer } = req.body;
    const q = await pool.query('SELECT correct, question FROM quiz_questions WHERE id = $1', [question_id]);
    if (q.rows.length === 0) return res.status(404).json({ error: 'Question not found' });

    const correct = q.rows[0].correct === answer;

    if (correct) {
      const gold = { easy: 50, medium: 100, hard: 200 }['easy'] || 50; // simplified
      await pool.query(
        'UPDATE players SET gold = gold + $1, quiz_streak = quiz_streak + 1, quiz_best_streak = GREATEST(quiz_best_streak, quiz_streak + 1) WHERE id = $2',
        [gold, req.player.id]
      );
      // Streak bonus
      const player = await pool.query('SELECT quiz_streak FROM players WHERE id = $1', [req.player.id]);
      const streak = player.rows[0].quiz_streak;
      const streakBonus = streak >= 5 ? 100 : streak >= 3 ? 50 : 0;
      if (streakBonus > 0) await pool.query('UPDATE players SET gold = gold + $1 WHERE id = $2', [streakBonus, req.player.id]);

      const updated = await pool.query('SELECT gold, quiz_streak, quiz_best_streak FROM players WHERE id = $1', [req.player.id]);
      res.json({ correct: true, gold_earned: gold + streakBonus, streak: updated.rows[0].quiz_streak, best_streak: updated.rows[0].quiz_best_streak, gold: updated.rows[0].gold });
    } else {
      await pool.query('UPDATE players SET quiz_streak = 0 WHERE id = $1', [req.player.id]);
      res.json({ correct: false, correct_answer: q.rows[0].correct, streak: 0 });
    }
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
