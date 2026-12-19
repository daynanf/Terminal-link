/**
 * Administrator session (FR21, UC09). Owner: T-1.4 (Gebremariam Godad).
 *
 *   POST   /api/v1/admin/session   { email, password }  -> 200 { admin: { id, name, email } }
 *   GET    /api/v1/admin/session   current admin or 401
 *   DELETE /api/v1/admin/session   sign out -> 204
 *
 * Request bodies here are never logged (NFR-6.7).
 */
import { Router } from 'express';
import { z } from 'zod';
import { HttpError, unauthorized } from '../../lib/httpErrors.js';
import { SESSION_COOKIE_NAME } from '../../middleware/session.js';
import { findAdmin, signIn } from './auth.controller.js';

export const authRouter = Router();

const credentialsSchema = z.object({
  email: z.string().trim().min(1).max(254),
  password: z.string().min(1).max(200),
});

const invalidCredentials = () =>
  new HttpError(401, 'INVALID_CREDENTIALS', 'Email or password is incorrect.');

const promisify = (fn) =>
  new Promise((resolve, reject) => fn((error) => (error ? reject(error) : resolve())));

authRouter.post('/', async (req, res) => {
  const parsed = credentialsSchema.safeParse(req.body);
  if (!parsed.success) throw invalidCredentials();

  const admin = await signIn(parsed.data.email, parsed.data.password);
  if (!admin) throw invalidCredentials();

  // New session id on sign-in prevents session fixation.
  await promisify((done) => req.session.regenerate(done));
  req.session.adminId = admin.id;
  await promisify((done) => req.session.save(done));
  res.json({ admin });
});

authRouter.get('/', async (req, res) => {
  const adminId = req.session?.adminId;
  const admin = adminId ? await findAdmin(adminId) : null;
  if (!admin) throw unauthorized();
  res.json({ admin });
});

authRouter.delete('/', async (req, res) => {
  if (req.session) await promisify((done) => req.session.destroy(done));
  res.clearCookie(SESSION_COOKIE_NAME);
  res.status(204).end();
});
