import { Router } from 'express';

/** GET /api/v1/health: used by the hosting provider and CI to check the API is up. */
export const healthRouter = Router();

healthRouter.get('/', (_req, res) => {
  res.json({ status: 'ok' });
});
