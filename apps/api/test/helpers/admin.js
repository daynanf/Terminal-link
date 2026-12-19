/**
 * Admin helpers for API tests: create an account and get a supertest agent that keeps the cookie.
 */
import request from 'supertest';
import { hashPassword } from '../../src/lib/passwords.js';
import * as accounts from '../../src/modules/auth/adminAccount.repository.js';

export const ADMIN_EMAIL = 'dev.admin@example.test';
export const ADMIN_PASSWORD = 'dev-password-123';

export async function createAdmin({ email = ADMIN_EMAIL, password = ADMIN_PASSWORD } = {}) {
  return accounts.create({ name: 'DEV Admin', email, passwordHash: await hashPassword(password) });
}

/** Creates the admin (unless `create: false`) and returns a signed-in agent. */
export async function signedInAgent(app, { create = true } = {}) {
  if (create) await createAdmin();
  const agent = request.agent(app);
  const response = await agent
    .post('/api/v1/admin/session')
    .send({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD });
  if (response.status !== 200) throw new Error(`Sign-in failed: ${response.status}`);
  return agent;
}
