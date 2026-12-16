import pg from 'pg';
import { createApp } from './app.js';

if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is not set');
pg.types.setTypeParser(1082, (v) => v); // keep dates as YYYY-MM-DD

const db = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const port = process.env.PORT || 4000;

createApp(db, process.env.JWT_SECRET).listen(port, () => {
  console.log(`API on http://localhost:${port}`);
});