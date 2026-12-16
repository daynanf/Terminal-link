/**
 * Administrator session (FR21, UC09). Owner: T-1.4 (Gebremariam Godad).
 *
 *   POST   /api/v1/admin/session   { email, password }  -> 200 { admin: { id, name, email } }
 *   GET    /api/v1/admin/session   current admin or 401
 *   DELETE /api/v1/admin/session   sign out -> 204
 *
 * Do NOT log request bodies here (NFR-6.7). Wrong email and wrong password must return the SAME
 * message, so nobody can find out which emails are registered (NFR-10.4).
 */
import { Router } from 'express';
import { notImplemented } from '../../lib/httpErrors.js';

export const authRouter = Router();

authRouter.post('/', (_req, _res, next) => next(notImplemented('T-1.4 sign in')));
authRouter.get('/', (_req, _res, next) => next(notImplemented('T-1.4 current session')));
authRouter.delete('/', (_req, _res, next) => next(notImplemented('T-1.4 sign out')));
