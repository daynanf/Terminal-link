import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../src/app.js';
import { query } from '../../src/db/pool.js';
import { setupTestDatabase } from '../helpers/testDb.js';
import { signedInAgent } from '../helpers/admin.js';
import { createDestination, createHub, terminalInput } from '../helpers/factories.js';

let testDb;
let agent;
let hub;
let destination;

beforeAll(async () => {
  testDb = await setupTestDatabase();
});
beforeEach(async () => {
  await testDb.reset();
  agent = await signedInAgent(createApp());
  hub = await createHub();
  destination = await createDestination();
});
afterAll(() => testDb.close());

const input = (overrides = {}) =>
  terminalInput({ hubId: hub.id, destinationIds: [destination.id], ...overrides });

describe('admin terminal API (US-01, T-1.2)', () => {
  it('refuses every terminal route without a signed-in administrator', async () => {
    const anonymous = request(createApp());
    const responses = await Promise.all([
      anonymous.get('/api/v1/admin/terminals'),
      anonymous.post('/api/v1/admin/terminals').send(input()),
      anonymous.get('/api/v1/admin/terminals/1'),
      anonymous.put('/api/v1/admin/terminals/1').send(input()),
    ]);
    for (const response of responses) {
      expect(response.status).toBe(401);
      expect(response.body.error.code).toBe('UNAUTHORIZED');
    }
  });

  it('creates an Active terminal (201) and lists it', async () => {
    const created = await agent
      .post('/api/v1/admin/terminals')
      .send(input({ nameEn: 'DEV Giorgis' }));
    expect(created.status).toBe(201);
    expect(created.body).toMatchObject({
      id: 1,
      nameEn: 'DEV Giorgis',
      status: 'Active',
      servedDestinations: [expect.objectContaining({ destinationId: destination.id })],
    });

    const list = await agent.get('/api/v1/admin/terminals');
    expect(list.body.map((t) => t.nameEn)).toEqual(['DEV Giorgis']);
    expect(list.body[0].hubNameEn).toBe(hub.nameEn);
  });

  it('returns 422 naming every invalid field and stores nothing (US-01 AC2)', async () => {
    const response = await agent
      .post('/api/v1/admin/terminals')
      .send({ ...input(), nameAm: '', lat: 12.5, lastVerifiedDate: '2999-01-01' });
    expect(response.status).toBe(422);
    expect(response.body.error.code).toBe('VALIDATION_FAILED');
    expect(response.body.error.fields.map((f) => f.field)).toEqual(
      expect.arrayContaining(['nameAm', 'lat', 'lastVerifiedDate']),
    );
    const { rows } = await query('SELECT count(*)::int AS n FROM terminal');
    expect(rows[0].n).toBe(0);
  });

  it('names an unknown hub or destination instead of failing with 500', async () => {
    const response = await agent
      .post('/api/v1/admin/terminals')
      .send(terminalInput({ hubId: 99, destinationIds: [destination.id, 98] }));
    expect(response.status).toBe(422);
    expect(response.body.error.fields).toEqual([
      { field: 'hubId', messageKey: 'validation.notFound' },
      { field: 'servedDestinations.1.destinationId', messageKey: 'validation.notFound' },
    ]);
  });

  it('refuses a second terminal with the same English name', async () => {
    await agent.post('/api/v1/admin/terminals').send(input({ nameEn: 'DEV Same' }));
    const duplicate = await agent
      .post('/api/v1/admin/terminals')
      .send(input({ nameEn: 'dev same' }));
    expect(duplicate.status).toBe(422);
    expect(duplicate.body.error.fields).toEqual([
      { field: 'nameEn', messageKey: 'validation.alreadyExists' },
    ]);
  });

  it('keeps an open-data record Draft until a field visit is recorded (FR27, US-01 AC3)', async () => {
    const refused = await agent
      .post('/api/v1/admin/terminals')
      .send(input({ verificationSource: 'OpenDataImport', status: 'Active' }));
    expect(refused.status).toBe(422);
    expect(refused.body.error.fields).toContainEqual({
      field: 'status',
      messageKey: 'validation.openDataIsDraft',
    });

    const draft = await agent
      .post('/api/v1/admin/terminals')
      .send(input({ verificationSource: 'OpenDataImport', status: 'Draft' }));
    expect(draft.status).toBe(201);
    expect(draft.body.status).toBe('Draft');

    // Publishing = recording the field visit.
    const published = await agent
      .put(`/api/v1/admin/terminals/${draft.body.id}`)
      .send(input({ verificationSource: 'FieldVisit', status: 'Active' }));
    expect(published.status).toBe(200);
    expect(published.body).toMatchObject({ status: 'Active', verificationSource: 'FieldVisit' });
  });

  it('updates a terminal and closes it instead of deleting it (NFR-1.8)', async () => {
    const { body: created } = await agent.post('/api/v1/admin/terminals').send(input());
    const closed = await agent
      .put(`/api/v1/admin/terminals/${created.id}`)
      .send(input({ nameEn: created.nameEn, status: 'Closed', closedDate: '2026-12-01' }));
    expect(closed.status).toBe(200);
    expect(closed.body).toMatchObject({ status: 'Closed', closedDate: '2026-12-01' });
    expect((await agent.delete(`/api/v1/admin/terminals/${created.id}`)).status).toBe(404);
    expect((await agent.get(`/api/v1/admin/terminals/${created.id}`)).status).toBe(200);
  });

  it('returns 404 for unknown or malformed ids', async () => {
    expect((await agent.get('/api/v1/admin/terminals/123')).status).toBe(404);
    expect((await agent.get('/api/v1/admin/terminals/abc')).status).toBe(404);
    expect((await agent.put('/api/v1/admin/terminals/123').send(input())).status).toBe(404);
  });
});

describe('admin destination API (FR26, T-1.2)', () => {
  it('creates and lists bilingual destinations, refusing duplicates and Latin-only Amharic', async () => {
    const created = await agent
      .post('/api/v1/admin/destinations')
      .send({ nameEn: 'DEV Ayat', nameAm: 'ዴቭ አያት' });
    expect(created.status).toBe(201);

    const duplicate = await agent
      .post('/api/v1/admin/destinations')
      .send({ nameEn: 'DEV AYAT', nameAm: 'ዴቭ አያት' });
    expect(duplicate.body.error.fields).toEqual([
      { field: 'nameEn', messageKey: 'validation.alreadyExists' },
    ]);

    const latin = await agent
      .post('/api/v1/admin/destinations')
      .send({ nameEn: 'DEV Other', nameAm: 'Other' });
    expect(latin.status).toBe(422);

    const list = await agent.get('/api/v1/admin/destinations');
    expect(list.body.map((d) => d.nameEn)).toContain('DEV Ayat');
  });
});
