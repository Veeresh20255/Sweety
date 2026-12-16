import { Router } from 'express';
import { HttpError, isDate } from './validation.js';

const iso = (y, m, d) => new Date(Date.UTC(y, m, d)).toISOString().slice(0, 10);

export function reportRange(type, date) {
  const [y, m, d] = date.split('-').map(Number); // JavaScript months start at 0
  if (type === 'daily') return { from: date, to: date };
  if (type === 'month-to-date') return { from: iso(y, m - 1, 1), to: date };
  if (type === 'monthly') return { from: iso(y, m - 2, 1), to: iso(y, m - 1, 0) };
  throw new HttpError(404, 'Unknown report.');
}

export function summarize(values) {
  if (!values.length) return { count: 0, highest: null, lowest: null, average: null };
  const sum = values.reduce((a, b) => a + b, 0);
  return {
    count: values.length,
    highest: Math.max(...values),
    lowest: Math.min(...values),
    average: Math.round((sum / values.length) * 10) / 10,
  };
}

export function reportRoutes(db) {
  const router = Router();

  router.get('/:type', async (req, res) => {
    const { date } = req.query;
    if (!isDate(date)) throw new HttpError(400, 'Please choose a valid date.');
    const range = reportRange(req.params.type, date);

    const { rows } = await db.query(
      `SELECT id, reading_date AS date, slot, value FROM readings
       WHERE user_id = $1 AND reading_date BETWEEN $2 AND $3
       ORDER BY reading_date,
         array_position(ARRAY['fasting','after_breakfast','after_lunch','after_dinner'], slot)`,
      [req.userId, range.from, range.to],
    );

    res.json({
      ...range,
      ...summarize(rows.map((r) => r.value)),
      ...(req.params.type === 'daily' && { readings: rows }),
    });
  });

  return router;
}