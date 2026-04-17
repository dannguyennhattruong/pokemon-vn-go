const pool = require('./pool');

// Calculate level from total XP
// Every 100 XP = 1 level, scaling slightly
function calcLevel(totalXP) {
  return Math.max(1, Math.floor(totalXP / 100) + 1);
}

// Award XP to player and auto-level
async function awardXP(playerId, xp, extraSql = '', extraParams = []) {
  // Build query with optional extra updates (gold, pokeballs, etc)
  let sql = `UPDATE players SET experience = experience + $1, level = GREATEST(1, (experience + $1) / 100 + 1)`;
  let params = [xp];
  let paramIdx = 2;

  if (extraSql) {
    // Replace $N placeholders in extraSql to continue numbering
    const adjustedSql = extraSql.replace(/\$(\d+)/g, (_, n) => `$${parseInt(n) + paramIdx - 1}`);
    sql += ', ' + adjustedSql;
    params.push(...extraParams);
    paramIdx += extraParams.length;
  }

  sql += ` WHERE id = $${paramIdx} RETURNING level, experience`;
  params.push(playerId);

  const result = await pool.query(sql, params);
  return result.rows[0]; // { level, experience }
}

module.exports = { calcLevel, awardXP };
