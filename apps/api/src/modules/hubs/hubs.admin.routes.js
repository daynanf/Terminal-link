/**
 * GET /api/v1/admin/hubs: hub list for the terminal editor (T-1.3). Owner: T-1.2 (Dinu Zeynu).
 */
import { Router } from 'express';
import { notImplemented } from '../../lib/httpErrors.js';

export const hubsAdminRouter = Router();

hubsAdminRouter.get('/', (_req, _res, next) => next(notImplemented('T-1.2 list hubs')));
