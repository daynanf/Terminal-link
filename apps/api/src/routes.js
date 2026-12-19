/**
 * Mounts every module under /api/v1. Public routes first, then admin routes behind requireAdmin.
 * Add new modules here; keep URL design consistent with docs/api-reference.md.
 */
import { Router } from 'express';
import { requireAdmin } from './middleware/requireAdmin.js';
import { healthRouter } from './modules/health/health.routes.js';
import { directoryRouter } from './modules/directory/directory.routes.js';
import { terminalsPublicRouter } from './modules/terminals/terminals.public.routes.js';
import { terminalsAdminRouter } from './modules/terminals/terminals.admin.routes.js';
import {
  photoFilesAdminRouter,
  photosAdminRouter,
  photosPublicRouter,
} from './modules/photos/photos.routes.js';
import { destinationsAdminRouter } from './modules/destinations/destinations.admin.routes.js';
import { hubsAdminRouter } from './modules/hubs/hubs.admin.routes.js';
import { authRouter } from './modules/auth/auth.routes.js';

export function createApiRouter() {
  const api = Router();

  // Public (passenger) routes: no sign-in, no personal data, no passenger location.
  api.use('/health', healthRouter);
  api.use('/directory', directoryRouter);
  api.use('/terminals', terminalsPublicRouter);
  api.use('/photos', photosPublicRouter);

  // Admin sign-in / sign-out (itself public).
  api.use('/admin/session', authRouter);

  // Everything else under /admin requires a signed-in administrator.
  const admin = Router();
  admin.use(requireAdmin);
  admin.use('/terminals', terminalsAdminRouter);
  admin.use('/terminals', photosAdminRouter);
  admin.use('/photos', photoFilesAdminRouter);
  admin.use('/destinations', destinationsAdminRouter);
  admin.use('/hubs', hubsAdminRouter);
  api.use('/admin', admin);

  return api;
}
