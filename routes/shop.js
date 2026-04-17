const router = require('express').Router();
const pool = require('../db/pool');
const auth = require('../middleware/auth');

// Get shop items
router.get('/items', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM item_types ORDER BY category, price');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Buy item
router.post('/buy', auth, async (req, res) => {
  try {
    const { item_id, quantity = 1 } = req.body;
    if (!item_id) return res.status(400).json({ error: 'item_id required' });

    const item = await pool.query('SELECT * FROM item_types WHERE id = $1', [item_id]);
    if (item.rows.length === 0) return res.status(404).json({ error: 'Item not found' });

    const totalCost = item.rows[0].price * quantity;
    const player = await pool.query('SELECT gold FROM players WHERE id = $1', [req.player.id]);

    if (player.rows[0].gold < totalCost) {
      return res.status(400).json({ error: `Khong du gold! Can ${totalCost}G, ban co ${player.rows[0].gold}G` });
    }

    // Deduct gold
    await pool.query('UPDATE players SET gold = gold - $1 WHERE id = $2', [totalCost, req.player.id]);

    // Handle pokeball items directly
    if (item.rows[0].effect_type === 'pokeball') {
      await pool.query('UPDATE players SET pokeballs = pokeballs + $1 WHERE id = $2',
        [item.rows[0].effect_value * quantity, req.player.id]);
    } else {
      // Add to player inventory (merge if exists)
      const existing = await pool.query(
        'SELECT id, quantity FROM player_items WHERE player_id = $1 AND item_type_id = $2',
        [req.player.id, item_id]
      );

      if (existing.rows.length > 0) {
        await pool.query('UPDATE player_items SET quantity = quantity + $1 WHERE id = $2',
          [quantity, existing.rows[0].id]);
      } else {
        await pool.query('INSERT INTO player_items (player_id, item_type_id, quantity) VALUES ($1, $2, $3)',
          [req.player.id, item_id, quantity]);
      }
    }

    // Log transaction
    await pool.query(
      'INSERT INTO transactions (player_id, type, amount, description) VALUES ($1, $2, $3, $4)',
      [req.player.id, 'spend_shop', -totalCost, `Mua ${quantity}x ${item.rows[0].name_vn}`]
    );

    const updated = await pool.query('SELECT gold, pokeballs FROM players WHERE id = $1', [req.player.id]);

    res.json({
      success: true,
      item: item.rows[0],
      quantity,
      total_cost: totalCost,
      gold: updated.rows[0].gold,
      pokeballs: updated.rows[0].pokeballs,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get player items
router.get('/inventory', auth, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT pi.id, pi.quantity, it.*
       FROM player_items pi
       JOIN item_types it ON pi.item_type_id = it.id
       WHERE pi.player_id = $1 AND pi.quantity > 0
       ORDER BY it.category, it.name`,
      [req.player.id]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Use item on a monster
router.post('/use', auth, async (req, res) => {
  try {
    const { item_id, monster_id } = req.body;
    if (!item_id) return res.status(400).json({ error: 'item_id required' });

    // Get player's item
    const itemResult = await pool.query(
      `SELECT pi.id as pi_id, pi.quantity, it.*
       FROM player_items pi JOIN item_types it ON pi.item_type_id = it.id
       WHERE pi.player_id = $1 AND it.id = $2 AND pi.quantity > 0`,
      [req.player.id, item_id]
    );

    if (itemResult.rows.length === 0) {
      return res.status(400).json({ error: 'Ban khong co item nay' });
    }

    const item = itemResult.rows[0];
    let result = { used: true, item: item.name_vn };

    // Apply effect
    switch (item.effect_type) {
      case 'heal_hp': {
        if (!monster_id) return res.status(400).json({ error: 'Chon quai vat de dung' });
        const mon = await pool.query(
          `SELECT pm.*, mt.base_hp FROM player_monsters pm
           JOIN monster_types mt ON pm.monster_type_id = mt.id
           WHERE pm.id = $1 AND pm.player_id = $2`,
          [monster_id, req.player.id]
        );
        if (mon.rows.length === 0) return res.status(404).json({ error: 'Monster not found' });
        const maxHp = mon.rows[0].hp;
        const newHp = Math.min(maxHp, mon.rows[0].hp + item.effect_value);
        await pool.query('UPDATE player_monsters SET hp = $1 WHERE id = $2', [newHp, monster_id]);
        result.message = `Hoi phuc ${newHp - mon.rows[0].hp + item.effect_value} HP`;
        break;
      }
      case 'boost_atk':
        if (!monster_id) return res.status(400).json({ error: 'Chon quai vat de dung' });
        await pool.query('UPDATE player_monsters SET attack = attack + $1 WHERE id = $2 AND player_id = $3',
          [item.effect_value, monster_id, req.player.id]);
        result.message = `+${item.effect_value} ATK`;
        break;
      case 'boost_def':
        if (!monster_id) return res.status(400).json({ error: 'Chon quai vat de dung' });
        await pool.query('UPDATE player_monsters SET defense = defense + $1 WHERE id = $2 AND player_id = $3',
          [item.effect_value, monster_id, req.player.id]);
        result.message = `+${item.effect_value} DEF`;
        break;
      case 'boost_spd':
        if (!monster_id) return res.status(400).json({ error: 'Chon quai vat de dung' });
        await pool.query('UPDATE player_monsters SET speed = speed + $1 WHERE id = $2 AND player_id = $3',
          [item.effect_value, monster_id, req.player.id]);
        result.message = `+${item.effect_value} SPD`;
        break;
      case 'boost_hp':
        if (!monster_id) return res.status(400).json({ error: 'Chon quai vat de dung' });
        await pool.query('UPDATE player_monsters SET hp = hp + $1 WHERE id = $2 AND player_id = $3',
          [item.effect_value, monster_id, req.player.id]);
        result.message = `+${item.effect_value} HP`;
        break;
      case 'boost_all':
        if (!monster_id) return res.status(400).json({ error: 'Chon quai vat de dung' });
        await pool.query(
          'UPDATE player_monsters SET hp = hp + $1, attack = attack + $1, defense = defense + $1, speed = speed + $1 WHERE id = $2 AND player_id = $3',
          [item.effect_value, monster_id, req.player.id]);
        result.message = `+${item.effect_value} tat ca chi so!`;
        break;
      case 'level_up':
        if (!monster_id) return res.status(400).json({ error: 'Chon quai vat de dung' });
        await pool.query(
          'UPDATE player_monsters SET level = level + 1, hp = hp + 5, attack = attack + 3, defense = defense + 3, speed = speed + 2 WHERE id = $1 AND player_id = $2',
          [monster_id, req.player.id]);
        result.message = 'Level Up! +5HP +3ATK +3DEF +2SPD';
        break;
      case 'incense':
      case 'lucky_egg':
      case 'greatball':
        result.message = `Da kich hoat ${item.name_vn}!`;
        break;
      case 'rename':
        result.message = 'Chuc nang doi ten chua ho tro';
        break;
      default:
        return res.status(400).json({ error: 'Item khong the su dung' });
    }

    // Consume item
    await pool.query('UPDATE player_items SET quantity = quantity - 1 WHERE id = $1', [item.pi_id]);

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Sell a monster for gold
router.post('/sell-monster', auth, async (req, res) => {
  try {
    const { monster_id } = req.body;
    if (!monster_id) return res.status(400).json({ error: 'monster_id required' });

    const mon = await pool.query(
      `SELECT pm.*, mt.name_vn, mt.rarity FROM player_monsters pm
       JOIN monster_types mt ON pm.monster_type_id = mt.id
       WHERE pm.id = $1 AND pm.player_id = $2`,
      [monster_id, req.player.id]
    );
    if (mon.rows.length === 0) return res.status(404).json({ error: 'Monster not found' });

    const goldValue = { common: 50, uncommon: 120, rare: 300, legendary: 800 }[mon.rows[0].rarity] || 50;
    const levelBonus = mon.rows[0].level * 10;
    const totalGold = goldValue + levelBonus;

    await pool.query('DELETE FROM player_monsters WHERE id = $1', [monster_id]);
    await pool.query('UPDATE players SET gold = gold + $1 WHERE id = $2', [totalGold, req.player.id]);

    await pool.query(
      'INSERT INTO transactions (player_id, type, amount, description) VALUES ($1, $2, $3, $4)',
      [req.player.id, 'earn_sell', totalGold, `Ban ${mon.rows[0].name_vn}`]
    );

    const updated = await pool.query('SELECT gold FROM players WHERE id = $1', [req.player.id]);

    res.json({
      success: true,
      monster_name: mon.rows[0].name_vn,
      gold_earned: totalGold,
      gold: updated.rows[0].gold,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
