import pg from 'pg';
import bcrypt from 'bcrypt';

const EMAIL = 'demo@sweety.test';
const PASSWORD = 'demo12345';
const SLOTS = ['fasting', 'after_breakfast', 'after_lunch', 'after_dinner'];
const BASE = [95, 140, 150, 135]; // typical starting value for each slot

const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
await db.connect();

try {
  const hash = await bcrypt.hash(PASSWORD, 10);
  const { rows } = await db.query(
    `INSERT INTO users (name, email, password_hash) VALUES ('Demo User', $1, $2)
     ON CONFLICT (email) DO UPDATE SET password_hash = EXCLUDED.password_hash
     RETURNING id`,
    [EMAIL, hash],
  );
  const userId = rows[0].id;

  // start clean, so the script can be run again
  await db.query('DELETE FROM readings WHERE user_id = $1', [userId]);

  for (let daysAgo = 0; daysAgo < 62; daysAgo++) {
    const day = new Date();
    day.setDate(day.getDate() - daysAgo);
    const date = day.toLocaleDateString('en-CA'); // YYYY-MM-DD

    // today gets only 2 readings, so you can still add some
    const count = daysAgo === 0 ? 2 : 4;
    for (let i = 0; i < count; i++) {
      const value = BASE[i] + ((daysAgo * 7 + i * 11) % 31) - 15;
      await db.query(
        'INSERT INTO readings (user_id, reading_date, slot, value) VALUES ($1, $2, $3, $4)',
        [userId, date, SLOTS[i], value],
      );
    }
  }
  console.log(`Demo data ready. Log in with ${EMAIL} / ${PASSWORD}`);
} finally {
  await db.end();
}