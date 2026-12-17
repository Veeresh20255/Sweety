import { Router } from 'express';
import { HttpError, validateReading, checkDayLimits, todayIn } from './validation.js';

const COLUMNS = 'id, reading_date AS date, slot, value';

export function readingRoutes(db) {
  const router = Router();

  const parseId = (raw) => {
    if (!/^\d{1,9}$/.test(raw)) throw new HttpError(404, 'Reading not found.');
    return Number(raw);
  };

  async function save(req, id) {
    const r = validateReading(req.body, todayIn(req.get('X-Timezone')));
    const taken = await db.query(
      'SELECT slot FROM readings WHERE user_id = $1 AND reading_date = $2 AND id <> $3',
      [req.userId, r.date, id ?? 0],
    );
    checkDayLimits(taken.rows.map((x) => x.slot), r.slot);

    const params = [req.userId, r.date, r.slot, r.value];
    const sql = id
      ? `UPDATE readings SET reading_date = $2, slot = $3, value = $4
         WHERE user_id = $1 AND id = $5 RETURNING ${COLUMNS}`
      : `INSERT INTO readings (user_id, reading_date, slot, value)
         VALUES ($1, $2, $3, $4) RETURNING ${COLUMNS}`;

    try {
      const { rows } = await db.query(sql, id ? [...params, id] : params);
      if (!rows[0]) throw new HttpError(404, 'Reading not found.');
      return rows[0];
    } catch (err) {
      if (err.code === '23505') {
        throw new HttpError(409, 'You already have a reading in this slot for this date.');
      }
      throw err;
    }
  }

    router.get('/', async (req, res) => {
    const { page, limit } = req.query;
    let sql = `SELECT ${COLUMNS} FROM readings WHERE user_id = $1
               ORDER BY reading_date DESC, id DESC`;
    const params = [req.userId];

    if (page !== undefined || limit !== undefined) {
      const p = Number(page ?? 1);
      const l = Number(limit ?? 20);
      if (!Number.isInteger(p) || p < 1 || p > 100000 || !Number.isInteger(l) || l < 1 || l > 100) {
        throw new HttpError(400, 'Page must be 1 or more, and limit must be 1 to 100.');
      }
      sql += ' LIMIT $2 OFFSET $3';
      params.push(l, (p - 1) * l);
    }

    const { rows } = await db.query(sql, params);
    res.json(rows);
  });

  router.post('/', async (req, res) => res.status(201).json(await save(req)));
  router.put('/:id', async (req, res) => res.json(await save(req, parseId(req.params.id))));

  router.delete('/:id', async (req, res) => {
    const { rowCount } = await db.query(
      'DELETE FROM readings WHERE id = $1 AND user_id = $2',
      [parseId(req.params.id), req.userId],
    );
    if (!rowCount) throw new HttpError(404, 'Reading not found.');
    res.status(204).end();
  });

  return router;
}