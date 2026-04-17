const router = require('express').Router();
const pool = require('../db/pool');
const auth = require('../middleware/auth');

// Get player monster's moves
router.get('/moves/:monsterId', auth, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT pmm.slot, pmm.current_pp, m.*
       FROM player_monster_moves pmm
       JOIN moves m ON pmm.move_id = m.id
       WHERE pmm.player_monster_id = $1
       ORDER BY pmm.slot`,
      [req.params.monsterId]
    );

    // If no moves assigned, auto-assign
    if (result.rows.length === 0) {
      await autoAssignMoves(req.params.monsterId);
      const retry = await pool.query(
        `SELECT pmm.slot, pmm.current_pp, m.*
         FROM player_monster_moves pmm
         JOIN moves m ON pmm.move_id = m.id
         WHERE pmm.player_monster_id = $1
         ORDER BY pmm.slot`,
        [req.params.monsterId]
      );
      return res.json(retry.rows);
    }

    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Auto-assign top 4 moves to a monster
async function autoAssignMoves(playerMonsterId) {
  const pm = await pool.query(
    'SELECT monster_type_id, level FROM player_monsters WHERE id = $1', [playerMonsterId]
  );
  if (pm.rows.length === 0) return;

  const { monster_type_id, level } = pm.rows[0];
  const moves = await pool.query(
    `SELECT mm.move_id, m.pp FROM monster_moves mm
     JOIN moves m ON m.id = mm.move_id
     WHERE mm.monster_type_id = $1 AND mm.learn_level <= $2
     ORDER BY m.power DESC NULLS LAST, mm.learn_level DESC
     LIMIT 4`,
    [monster_type_id, level]
  );

  for (let i = 0; i < moves.rows.length; i++) {
    await pool.query(
      `INSERT INTO player_monster_moves (player_monster_id, move_id, slot, current_pp)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (player_monster_id, slot) DO NOTHING`,
      [playerMonsterId, moves.rows[i].move_id, i + 1, moves.rows[i].pp]
    );
  }
}

// Start a battle with move selection
router.post('/wild', auth, async (req, res) => {
  try {
    const { player_monster_id, move_id } = req.body;
    if (!player_monster_id) return res.status(400).json({ error: 'player_monster_id required' });

    // Get player's monster
    const pmResult = await pool.query(
      `SELECT pm.*, mt.name, mt.name_vn, mt.type, mt.rarity, mt.skill_name, mt.skill_name_vn
       FROM player_monsters pm JOIN monster_types mt ON pm.monster_type_id = mt.id
       WHERE pm.id = $1 AND pm.player_id = $2`,
      [player_monster_id, req.player.id]
    );
    if (pmResult.rows.length === 0) return res.status(404).json({ error: 'Monster not found' });

    // Get player's moves
    let playerMoves = await pool.query(
      `SELECT pmm.slot, pmm.current_pp, m.*
       FROM player_monster_moves pmm JOIN moves m ON pmm.move_id = m.id
       WHERE pmm.player_monster_id = $1 ORDER BY pmm.slot`,
      [player_monster_id]
    );

    if (playerMoves.rows.length === 0) {
      await autoAssignMoves(player_monster_id);
      playerMoves = await pool.query(
        `SELECT pmm.slot, pmm.current_pp, m.*
         FROM player_monster_moves pmm JOIN moves m ON pmm.move_id = m.id
         WHERE pmm.player_monster_id = $1 ORDER BY pmm.slot`,
        [player_monster_id]
      );
    }

    // Pick random opponent
    const oppResult = await pool.query(
      `SELECT * FROM monster_types WHERE evolution_stage = 1 OR evolution_stage IS NULL ORDER BY random() LIMIT 1`
    );
    const opponent = oppResult.rows[0];
    const playerMon = pmResult.rows[0];

    // Get opponent moves
    const oppMoves = await pool.query(
      `SELECT m.* FROM monster_moves mm JOIN moves m ON m.id = mm.move_id
       WHERE mm.monster_type_id = $1 ORDER BY m.power DESC NULLS LAST LIMIT 4`,
      [opponent.id]
    );

    // Simulate battle
    let playerHp = playerMon.hp;
    let opponentHp = opponent.base_hp;
    const rounds = [];
    let round = 0;
    const maxRounds = 25;

    while (playerHp > 0 && opponentHp > 0 && round < maxRounds) {
      round++;
      const playerFirst = playerMon.speed >= opponent.base_speed;

      // Player picks a move (random for auto-battle, or specified)
      const pMovePool = playerMoves.rows.filter(m => m.current_pp > 0);
      const pMove = pMovePool.length > 0 ? pMovePool[Math.floor(Math.random() * pMovePool.length)] : { name_vn: 'Lao Vao', power: 35, type: 'normal', accuracy: 100, category: 'attack', effect: null };

      // Opponent picks a random move
      const oMovePool = oppMoves.rows.length > 0 ? oppMoves.rows : [{ name_vn: 'Lao Vao', power: 35, type: 'normal', accuracy: 100, category: 'attack', effect: null }];
      const oMove = oMovePool[Math.floor(Math.random() * oMovePool.length)];

      const attackers = playerFirst
        ? [{ tag: 'player', move: pMove, atk: playerMon.attack, def: opponent.base_defense, monType: playerMon.type },
           { tag: 'opponent', move: oMove, atk: opponent.base_attack, def: playerMon.defense, monType: opponent.type }]
        : [{ tag: 'opponent', move: oMove, atk: opponent.base_attack, def: playerMon.defense, monType: opponent.type },
           { tag: 'player', move: pMove, atk: playerMon.attack, def: opponent.base_defense, monType: playerMon.type }];

      for (const attacker of attackers) {
        const move = attacker.move;

        // Accuracy check
        if (Math.random() * 100 > (move.accuracy || 100)) {
          rounds.push({
            round, attacker: attacker.tag, move_name: move.name_vn,
            missed: true, damage: 0, player_hp: playerHp, opponent_hp: opponentHp,
          });
          continue;
        }

        if (move.category === 'heal') {
          // Heal move
          const healAmt = attacker.tag === 'player' ? Math.floor(playerMon.hp * 0.3) : Math.floor(opponent.base_hp * 0.3);
          if (attacker.tag === 'player') {
            playerHp = Math.min(playerMon.hp, playerHp + healAmt);
          } else {
            opponentHp = Math.min(opponent.base_hp, opponentHp + healAmt);
          }
          rounds.push({
            round, attacker: attacker.tag, move_name: move.name_vn, move_type: move.type,
            healed: healAmt, damage: 0, player_hp: playerHp, opponent_hp: opponentHp,
          });
          continue;
        }

        if (move.category === 'defense') {
          rounds.push({
            round, attacker: attacker.tag, move_name: move.name_vn, move_type: move.type,
            buffed: true, damage: 0, player_hp: playerHp, opponent_hp: opponentHp,
          });
          continue;
        }

        // Attack move
        const typeBonus = getTypeBonus(move.type, attacker.tag === 'player' ? opponent.type : playerMon.type);
        const stab = move.type === attacker.monType ? 1.2 : 1.0; // Same Type Attack Bonus
        const dmgMultiplier = 0.85 + Math.random() * 0.3;
        const critical = Math.random() < 0.08;
        const critMult = critical ? 1.5 : 1.0;

        let damage = Math.max(5, Math.floor(
          (move.power * (attacker.atk / attacker.def) * 0.5 * dmgMultiplier * typeBonus * stab * critMult)
        ));

        // Apply effect
        let effectMsg = null;
        if (move.effect === 'burn' && Math.random() < 0.2) effectMsg = 'Bi bong!';
        if (move.effect === 'paralyze' && Math.random() < 0.25) effectMsg = 'Bi te liet!';

        if (attacker.tag === 'player') {
          opponentHp = Math.max(0, opponentHp - damage);
        } else {
          playerHp = Math.max(0, playerHp - damage);
        }

        rounds.push({
          round, attacker: attacker.tag, move_name: move.name_vn, move_type: move.type,
          damage, critical, type_bonus: typeBonus > 1, stab: stab > 1,
          effect: effectMsg, player_hp: playerHp, opponent_hp: opponentHp,
        });

        if (playerHp <= 0 || opponentHp <= 0) break;
      }
    }

    const won = opponentHp <= 0;
    const xpGain = won ? { common: 80, uncommon: 150, rare: 300, legendary: 600 }[opponent.rarity] || 80 : 20;
    const goldGain = won ? { common: 30, uncommon: 80, rare: 200, legendary: 500 }[opponent.rarity] || 30 : 10;

    await pool.query(
      'INSERT INTO battles (player_id, player_monster_id, opponent_monster_type_id, won, rounds, xp_gained) VALUES ($1,$2,$3,$4,$5,$6)',
      [req.player.id, player_monster_id, opponent.id, won, round, xpGain]
    );

    await pool.query('UPDATE players SET experience = experience + $1, gold = gold + $2, level = GREATEST(1, (experience + $1) / 100 + 1) WHERE id = $3', [xpGain, goldGain, req.player.id]);
    if (won) await pool.query('UPDATE players SET total_battles_won = total_battles_won + 1 WHERE id = $1', [req.player.id]);

    // Level up monster and check for new moves
    let newMoveLeaned = null;
    if (won) {
      const levelResult = await pool.query(
        `UPDATE player_monsters SET
          experience = experience + $1,
          level = level + CASE WHEN experience + $1 >= level * 100 THEN 1 ELSE 0 END
         WHERE id = $2 RETURNING level, experience`,
        [xpGain, player_monster_id]
      );

      // Check if new move learned at new level
      const newLevel = levelResult.rows[0].level;
      const learnableMove = await pool.query(
        `SELECT m.* FROM monster_moves mm JOIN moves m ON m.id = mm.move_id
         WHERE mm.monster_type_id = $1 AND mm.learn_level = $2
         AND mm.move_id NOT IN (SELECT move_id FROM player_monster_moves WHERE player_monster_id = $3)
         LIMIT 1`,
        [pmResult.rows[0].monster_type_id, newLevel, player_monster_id]
      );

      if (learnableMove.rows.length > 0) {
        const move = learnableMove.rows[0];
        const slots = await pool.query('SELECT slot FROM player_monster_moves WHERE player_monster_id = $1', [player_monster_id]);
        const usedSlots = slots.rows.map(r => r.slot);
        let slot = [1, 2, 3, 4].find(s => !usedSlots.includes(s));
        if (!slot) slot = 4;

        await pool.query(
          `INSERT INTO player_monster_moves (player_monster_id, move_id, slot, current_pp) VALUES ($1,$2,$3,$4)
           ON CONFLICT (player_monster_id, slot) DO UPDATE SET move_id = $2, current_pp = $4`,
          [player_monster_id, move.id, slot, move.pp]
        );
        newMoveLeaned = { name: move.name, name_vn: move.name_vn, type: move.type, power: move.power };
      }

      // Check evolution availability
      const canEvolve = await pool.query(
        'SELECT name_vn FROM monster_types WHERE evolves_from = $1 AND evolve_level <= $2',
        [pmResult.rows[0].monster_type_id, newLevel]
      );

      if (canEvolve.rows.length > 0) {
        newMoveLeaned = newMoveLeaned || {};
        newMoveLeaned.can_evolve = true;
        newMoveLeaned.evolves_to = canEvolve.rows[0].name_vn;
      }
    }

    res.json({
      won, rounds, total_rounds: round,
      xp_gained: xpGain, gold_gained: goldGain,
      new_move: newMoveLeaned,
      player_monster: {
        id: playerMon.id, name: playerMon.name, name_vn: playerMon.name_vn,
        type: playerMon.type, hp: playerMon.hp, attack: playerMon.attack,
        defense: playerMon.defense, speed: playerMon.speed,
        moves: playerMoves.rows.map(m => ({ name_vn: m.name_vn, type: m.type, power: m.power, pp: m.current_pp, category: m.category })),
      },
      opponent: {
        id: opponent.id, name: opponent.name, name_vn: opponent.name_vn,
        type: opponent.type, rarity: opponent.rarity, hp: opponent.base_hp,
        attack: opponent.base_attack, defense: opponent.base_defense, speed: opponent.base_speed,
        moves: oppMoves.rows.map(m => ({ name_vn: m.name_vn, type: m.type, power: m.power, category: m.category })),
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

function getTypeBonus(attackType, defenderType) {
  const advantages = { fire: 'wind', water: 'fire', earth: 'water', wind: 'earth', spirit: 'spirit' };
  if (attackType === 'normal') return 1.0;
  if (advantages[attackType] === defenderType) return 1.5;
  if (advantages[defenderType] === attackType) return 0.7;
  return 1.0;
}

module.exports = router;
