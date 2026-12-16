import express from 'express';
import { authRoutes, requireAuth } from './auth.js';
import { readingRoutes } from './readings.js';
import { reportRoutes } from './reports.js';

export function createApp(db, secret) {
  const app = express();
  app.use(express.json());

  app.use('/api/auth', authRoutes(db, secret));
  app.use('/api/readings', requireAuth(secret), readingRoutes(db));
  app.use('/api/reports', requireAuth(secret), reportRoutes(db));

  app.use((err, req, res, next) => {
    const status = err.status || 500;
    if (status === 500) console.error(err);
    res.status(status).json({ error: status === 500 ? 'Something went wrong.' : err.message });
  });

  return app;
}