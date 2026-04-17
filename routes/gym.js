const router = require('express').Router();
const pool = require('../db/pool');
const auth = require('../middleware/auth');

// Get gym info for a landmark
router.get('/:landmarkId', async (req, res) => {
  try {
    const gym = await pool.query(
      `SELECT gl.*, l.name as landmark_name
       FROM gym_leaders gl JOIN landmarks l ON gl.landmark_id = l.id
       WHERE gl.landmark_id = $1`,
      [req.params.landmarkId]
    );
    if (gym.rows.length === 0) return res.json({ has_gym: false });

    const leader = gym.rows[0];
    const monsters = await pool.query(
      `SELECT glm.level, glm.slot, mt.*
       FROM gym_leader_monsters glm JOIN monster_types mt ON glm.monster_type_id = mt.id
       WHERE glm.gym_leader_id = $1 ORDER BY glm.slot`,
      [leader.id]
    );

    res.json({ has_gym: true, leader, monsters: monsters.rows });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Battle a gym leader
router.post('/battle/:gymLeaderId', auth, async (req, res) => {
  try {
    const { player_monster_id } = req.body;
    const { gymLeaderId } = req.params;
    if (!player_monster_id) return res.status(400).json({ error: 'player_monster_id required' });

    // Check if already beaten
    const badge = await pool.query(
      'SELECT * FROM player_badges WHERE player_id = $1 AND gym_leader_id = $2',
      [req.player.id, gymLeaderId]
    );
    const alreadyBeaten = badge.rows.length > 0;

    // Get leader
    const leaderResult = await pool.query('SELECT * FROM gym_leaders WHERE id = $1', [gymLeaderId]);
    if (leaderResult.rows.length === 0) return res.status(404).json({ error: 'Gym Leader not found' });
    const leader = leaderResult.rows[0];

    // Get leader's monsters
    const leaderMonsters = await pool.query(
      `SELECT glm.level, mt.* FROM gym_leader_monsters glm
       JOIN monster_types mt ON glm.monster_type_id = mt.id
       WHERE glm.gym_leader_id = $1 ORDER BY glm.slot`,
      [gymLeaderId]
    );

    // Get player's monster
    const pmResult = await pool.query(
      `SELECT pm.*, mt.name, mt.name_vn, mt.type FROM player_monsters pm
       JOIN monster_types mt ON pm.monster_type_id = mt.id
       WHERE pm.id = $1 AND pm.player_id = $2`,
      [player_monster_id, req.player.id]
    );
    if (pmResult.rows.length === 0) return res.status(404).json({ error: 'Monster not found' });
    const playerMon = pmResult.rows[0];

    // Battle through all leader's monsters
    let playerHp = playerMon.hp;
    const allRounds = [];
    let monstersDefeated = 0;

    for (const oppRaw of leaderMonsters.rows) {
      let opponentHp = Math.floor(oppRaw.base_hp * (oppRaw.level / 10));
      const oppAtk = Math.floor(oppRaw.base_attack * (oppRaw.level / 10));
      const oppDef = Math.floor(oppRaw.base_defense * (oppRaw.level / 10));
      const oppSpd = Math.floor(oppRaw.base_speed * (oppRaw.level / 10));
      const oppMaxHp = opponentHp;

      allRounds.push({
        type: 'intro', opponent_name: oppRaw.name_vn, opponent_level: oppRaw.level,
        player_hp: playerHp, player_max_hp: playerMon.hp,
        opponent_hp: opponentHp, opponent_max_hp: oppMaxHp,
      });

      let round = 0;
      while (playerHp > 0 && opponentHp > 0 && round < 20) {
        round++;
        const playerFirst = playerMon.speed >= oppSpd;
        const fighters = playerFirst
          ? [{ tag: 'player', atk: playerMon.attack, def: oppDef, type: playerMon.type, oType: oppRaw.type },
             { tag: 'opponent', atk: oppAtk, def: playerMon.defense, type: oppRaw.type, oType: playerMon.type }]
          : [{ tag: 'opponent', atk: oppAtk, def: playerMon.defense, type: oppRaw.type, oType: playerMon.type },
             { tag: 'player', atk: playerMon.attack, def: oppDef, type: playerMon.type, oType: oppRaw.type }];

        for (const f of fighters) {
          const typeBonus = getTypeBonus(f.type, f.oType);
          const dmg = Math.max(5, Math.floor(f.atk * (0.85 + Math.random() * 0.3) * typeBonus - f.def * 0.3));
          const critical = Math.random() < 0.1;
          const finalDmg = critical ? Math.floor(dmg * 1.5) : dmg;

          if (f.tag === 'player') {
            opponentHp = Math.max(0, opponentHp - finalDmg);
          } else {
            playerHp = Math.max(0, playerHp - finalDmg);
          }

          allRounds.push({
            type: 'attack', attacker: f.tag, damage: finalDmg, critical,
            type_bonus: typeBonus > 1,
            opponent_name: oppRaw.name_vn,
            player_hp: playerHp, player_max_hp: playerMon.hp,
            opponent_hp: opponentHp, opponent_max_hp: oppMaxHp,
          });

          if (playerHp <= 0 || opponentHp <= 0) break;
        }
      }

      if (opponentHp <= 0) {
        monstersDefeated++;
        allRounds.push({ type: 'defeated', opponent_name: oppRaw.name_vn });
      }
      if (playerHp <= 0) break;
    }

    const won = monstersDefeated === leaderMonsters.rows.length;

    // Award badge if first win
    let badgeEarned = false;
    if (won && !alreadyBeaten) {
      await pool.query(
        'INSERT INTO player_badges (player_id, gym_leader_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
        [req.player.id, gymLeaderId]
      );
      await pool.query(
        'UPDATE players SET gold = gold + $1, experience = experience + $2, level = GREATEST(1, (experience + $2) / 100 + 1) WHERE id = $3',
        [leader.reward_gold, leader.reward_xp, req.player.id]
      );
      badgeEarned = true;
    } else if (won) {
      // Repeat win: smaller reward
      await pool.query(
        'UPDATE players SET gold = gold + $1, experience = experience + $2, level = GREATEST(1, (experience + $2) / 100 + 1) WHERE id = $3',
        [Math.floor(leader.reward_gold * 0.3), Math.floor(leader.reward_xp * 0.3), req.player.id]
      );
    }

    // Count total badges
    const badgeCount = await pool.query(
      'SELECT COUNT(*) FROM player_badges WHERE player_id = $1', [req.player.id]
    );

    res.json({
      won,
      rounds: allRounds,
      monsters_defeated: monstersDefeated,
      total_monsters: leaderMonsters.rows.length,
      badge_earned: badgeEarned,
      badge_name: leader.badge_name_vn,
      badge_icon: leader.badge_icon,
      reward_gold: won ? (badgeEarned ? leader.reward_gold : Math.floor(leader.reward_gold * 0.3)) : 0,
      reward_xp: won ? (badgeEarned ? leader.reward_xp : Math.floor(leader.reward_xp * 0.3)) : 0,
      total_badges: parseInt(badgeCount.rows[0].count),
      leader: { name_vn: leader.name_vn, title_vn: leader.title_vn },
    });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Get player's badges
router.get('/badges/my', auth, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT pb.earned_at, gl.*, l.name as landmark_name
       FROM player_badges pb
       JOIN gym_leaders gl ON pb.gym_leader_id = gl.id
       JOIN landmarks l ON gl.landmark_id = l.id
       WHERE pb.player_id = $1 ORDER BY pb.earned_at`,
      [req.player.id]
    );
    res.json(result.rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

function getTypeBonus(atkType, defType) {
  const adv = { fire: 'wind', water: 'fire', earth: 'water', wind: 'earth', spirit: 'spirit' };
  if (adv[atkType] === defType) return 1.5;
  if (adv[defType] === atkType) return 0.7;
  return 1.0;
}

module.exports = router;
