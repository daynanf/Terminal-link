import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../../src/app.js';

describe('GET /api/v1/health', () => {
  it('responds 200 with status ok', async () => {
    const response = await request(createApp()).get('/api/v1/health');
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: 'ok' });
  });

  it('returns the standard JSON error body for unknown routes', async () => {
    const response = await request(createApp()).get('/api/v1/does-not-exist');
    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe('NOT_FOUND');
  });

  it('refuses admin routes when nobody is signed in', async () => {
    const response = await request(createApp()).get('/api/v1/admin/terminals');
    expect(response.status).toBeGreaterThanOrEqual(400);
  });
});
