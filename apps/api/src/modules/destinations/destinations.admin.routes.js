/**
 * Admin destinations, used by the terminal editor's destination picker (FR26, T-1.3).
 * Owner: T-1.2 (Dinu Zeynu).
 *
 *   GET  /api/v1/admin/destinations
 *   POST /api/v1/admin/destinations   { nameEn, nameAm }  -> 201
 */
import { Router } from 'express';
import { notImplemented } from '../../lib/httpErrors.js';

export const destinationsAdminRouter = Router();

destinationsAdminRouter.get('/', (_req, _res, next) =>
  next(notImplemented('T-1.2 list destinations')),
);
destinationsAdminRouter.post('/', (_req, _res, next) =>
  next(notImplemented('T-1.2 create destination')),
);
