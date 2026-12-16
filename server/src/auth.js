import { Router } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { HttpError } from './validation.js';

export function authRoutes(db, secret) {
  const router = Router();

  const session = (user) => ({
    token: jwt.sign({ sub: String(user.id) }, secret, { expiresIn: '7d' }),
    user: { name: user.name, email: user.email },
  });
  const clean = (v) => (typeof v === 'string' ? v.trim() : '');

  router.post('/register', async (req, res) => {
    const name = clean(req.body?.name);
    const email = clean(req.body?.email).toLowerCase();
    const password = String(req.body?.password ?? '');

    if (!name) throw new HttpError(400, 'Please enter your name.');
    if (!/^\S+@\S+\.\S+$/.test(email)) throw new HttpError(400, 'Please enter a valid email.');
    if (password.length < 8 || Buffer.byteLength(password) > 72) {
      throw new HttpError(400, 'Password must be 8 to 72 characters.');
    }

    const hash = await bcrypt.hash(password, 10);
    const { rows } = await db.query(
      `INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3)
       ON CONFLICT (email) DO NOTHING RETURNING id, name, email`,
      [name, email, hash],
    );
    if (!rows[0]) throw new HttpError(409, 'An account with this email already exists.');
    res.status(201).json(session(rows[0]));
  });

  router.post('/login', async (req, res) => {
    const email = clean(req.body?.email).toLowerCase();
    const { rows } = await db.query('SELECT * FROM users WHERE email = $1', [email]);
    const ok = rows[0] && (await bcrypt.compare(String(req.body?.password ?? ''), rows[0].password_hash));
    if (!ok) throw new HttpError(401, 'Wrong email or password.');
    res.json(session(rows[0]));
  });

  return router;
}

export const requireAuth = (secret) => (req, res, next) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    req.userId = Number(jwt.verify(token, secret).sub);
    next();
  } catch {
    res.status(401).json({ error: 'Please log in again.' });
  }
};