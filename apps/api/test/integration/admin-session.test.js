import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../src/app.js';
import { query } from '../../src/db/pool.js';
import { setupTestDatabase } from '../helpers/testDb.js';
import { ADMIN_EMAIL, ADMIN_PASSWORD, createAdmin } from '../helpers/admin.js';

let testDb;
let app;
beforeAll(async () => {
  testDb = await setupTestDatabase();
});
beforeEach(async () => {
  await testDb.reset();
  app = createApp();
  await createAdmin();
});
afterAll(() => testDb.close());

const signIn = (agent, password = ADMIN_PASSWORD, email = ADMIN_EMAIL) =>
  agent.post('/api/v1/admin/session').send({ email, password });

describe('admin session (FR21, T-1.4)', () => {
  it('signs in and sets an httpOnly, SameSite=Lax session cookie', async () => {
    const response = await signIn(request(app));
    expect(response.status).toBe(200);
    expect(response.body.admin).toEqual({ id: 1, name: 'DEV Admin', email: ADMIN_EMAIL });
    const cookie = response.headers['set-cookie'][0];
    expect(cookie).toMatch(/^tl\.sid=/);
    expect(cookie).toMatch(/HttpOnly/i);
    expect(cookie).toMatch(/SameSite=Lax/i);
  });

  it('accepts the email in any letter case', async () => {
    expect((await signIn(request(app), ADMIN_PASSWORD, ADMIN_EMAIL.toUpperCase())).status).toBe(
      200,
    );
  });

  it('returns the same 401 for an unknown email and a wrong password (NFR-10.4)', async () => {
    const unknown = await signIn(request(app), ADMIN_PASSWORD, 'nobody@example.test');
    const wrong = await signIn(request(app), 'wrong-password');
    expect(unknown.status).toBe(401);
    expect(wrong.status).toBe(401);
    expect(unknown.body).toEqual(wrong.body);
    expect(wrong.body.error.code).toBe('INVALID_CREDENTIALS');
  });

  it('never returns the password hash', async () => {
    const agent = request.agent(app);
    const signedIn = await signIn(agent);
    const current = await agent.get('/api/v1/admin/session');
    expect(JSON.stringify([signedIn.body, current.body])).not.toMatch(/hash|\$2[aby]\$/i);
  });

  it('reports the current admin and refuses admin routes after sign-out', async () => {
    const agent = request.agent(app);
    await signIn(agent);
    expect((await agent.get('/api/v1/admin/session')).body.admin.email).toBe(ADMIN_EMAIL);
    expect((await agent.get('/api/v1/admin/hubs')).status).toBe(200);

    expect((await agent.delete('/api/v1/admin/session')).status).toBe(204);
    expect((await agent.get('/api/v1/admin/session')).status).toBe(401);
    expect((await agent.get('/api/v1/admin/hubs')).status).toBe(401);
  });

  it('does not set a cookie for passengers', async () => {
    const response = await request(app).get('/api/v1/health');
    expect(response.headers['set-cookie']).toBeUndefined();
  });

  it('locks the account after 5 wrong passwords, even for the right password (NFR-10.4)', async () => {
    for (let attempt = 0; attempt < 5; attempt += 1) {
      expect((await signIn(request(app), 'wrong-password')).status).toBe(401);
    }
    const locked = await signIn(request(app));
    expect(locked.status).toBe(401);
    expect(locked.body.error.code).toBe('INVALID_CREDENTIALS');

    // After the lock expires the right password works again and the counters reset.
    await query(`UPDATE admin_account SET locked_until = now() - interval '1 minute'`);
    expect((await signIn(request(app))).status).toBe(200);
    const { rows } = await query('SELECT failed_attempts FROM admin_account');
    expect(rows[0].failed_attempts).toBe(0);
  });

  it('restarts the failure count after the 15-minute window', async () => {
    for (let attempt = 0; attempt < 4; attempt += 1) await signIn(request(app), 'wrong-password');
    await query(`UPDATE admin_account SET first_failed_at = now() - interval '16 minutes'`);
    await signIn(request(app), 'wrong-password');
    expect((await signIn(request(app))).status).toBe(200);
  });

  it('rejects a malformed body with the same 401', async () => {
    const response = await request(app).post('/api/v1/admin/session').send({ email: 42 });
    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe('INVALID_CREDENTIALS');
  });
});
