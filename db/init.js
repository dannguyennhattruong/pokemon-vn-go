// Auto-initialize database on first deploy
const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL?.includes('neon') ? { rejectUnauthorized: false } : false,
});

async function init() {
  console.log('🔧 Initializing database...');

  const sqlFiles = [
    'schema.sql',
    'seed.sql',
    'seed_v2.sql',
    'migrate_v2.sql',
    'migrate_v3.sql',
    'migrate_v4.sql',
    'migrate_v5.sql',
    'migrate_v6.sql',
    'migrate_v7.sql',
    'migrate_v8.sql',
    'migrate_v9_locations.sql',
    'migrate_v10_hcm_pokestops.sql',
    'migrate_v11_friends.sql',
    'migrate_v12_poi.sql',
  ];

  for (const file of sqlFiles) {
    const filePath = path.join(__dirname, file);
    if (!fs.existsSync(filePath)) {
      console.log(`⏭️  Skipping ${file} (not found)`);
      continue;
    }
    try {
      const sql = fs.readFileSync(filePath, 'utf-8');
      await pool.query(sql);
      console.log(`✅ ${file}`);
    } catch (err) {
      // Ignore "already exists" errors
      if (err.message.includes('already exists') || err.code === '42P07' || err.code === '23505') {
        console.log(`⏭️  ${file} (already applied)`);
      } else {
        console.error(`❌ ${file}: ${err.message}`);
      }
    }
  }

  console.log('🎮 Database ready!');
  await pool.end();
}

init().catch(console.error);
