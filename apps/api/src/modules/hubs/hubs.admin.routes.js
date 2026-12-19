/**
 * GET /api/v1/admin/hubs: hub list for the terminal editor (T-1.3). Owner: T-1.2 (Dinu Zeynu).
 */
import { Router } from 'express';
import * as hubs from './hubs.repository.js';

export const hubsAdminRouter = Router();

hubsAdminRouter.get('/', async (_req, res) => {
  res.json(await hubs.findAll());
});
