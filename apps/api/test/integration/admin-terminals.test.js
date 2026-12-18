import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../../src/app.js';

// Owner: T-1.7 (Dagmawi Tesfu). Covers US-01 through the API.
// Authenticated cases need real migrations, test-only fixtures and T-1.4 sessions.
describe('admin terminal API', () => {
  it('refuses every request without a signed-in administrator (401)', async () => {
    const client = request(createApp());
    const path = '/api/v1/admin/terminals';
    const responses = await Promise.all([
      client.get(path),
      client.post(path).send({}),
      client.get(`${path}/1`),
      client.put(`${path}/1`).send({}),
    ]);

    for (const response of responses) {
      expect(response.status).toBe(401);
      expect(response.body.error.code).toBe('UNAUTHORIZED');
    }
  });

  it.todo('creates an Active terminal with valid data (201) and shows it in the public directory');
  it.todo('returns 422 naming every invalid field and stores nothing');
  it.todo('stores an OpenDataImport record as Draft and keeps it out of the public directory');
  it.todo('closes a terminal instead of deleting it (closedDate set)');
});
