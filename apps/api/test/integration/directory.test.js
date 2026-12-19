import { gzipSync } from 'node:zlib';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { todayInAddisAbaba } from '@terminallink/shared';
import { createApp } from '../../src/app.js';
import { query } from '../../src/db/pool.js';
import { clearDirectoryCache } from '../../src/modules/directory/directory.controller.js';
import * as places from '../../src/modules/places/places.repository.js';
import { setupTestDatabase } from '../helpers/testDb.js';
import { signedInAgent } from '../helpers/admin.js';
import {
  createDestination,
  createHub,
  createTerminal,
  terminalInput,
} from '../helpers/factories.js';

let testDb;
let app;
beforeAll(async () => {
  testDb = await setupTestDatabase();
});
beforeEach(async () => {
  await testDb.reset();
  clearDirectoryCache();
  app = createApp();
});
afterAll(() => testDb.close());

const daysAgo = (days) => {
  const date = new Date(`${todayInAddisAbaba()}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() - days);
  return date.toISOString().slice(0, 10);
};

describe('GET /api/v1/directory (T-2.4, T-2.5)', () => {
  it('returns Active and Closed terminals but never Draft ones', async () => {
    const hub = await createHub();
    const d = await createDestination();
    const base = { hubId: hub.id, destinationIds: [d.id] };
    await createTerminal({ ...base, nameEn: 'DEV Active' });
    await createTerminal({
      ...base,
      nameEn: 'DEV Closed',
      status: 'Closed',
      closedDate: daysAgo(3),
    });
    await createTerminal({ ...base, nameEn: 'DEV Draft', status: 'Draft' });

    const response = await request(app).get('/api/v1/directory');
    expect(response.status).toBe(200);
    expect(response.body.terminals.map((t) => t.nameEn)).toEqual(['DEV Active', 'DEV Closed']);
  });

  it('returns only the public fields of the contract', async () => {
    const hub = await createHub();
    const d = await createDestination();
    await createTerminal({ hubId: hub.id, destinationIds: [d.id] });
    const { body } = await request(app).get('/api/v1/directory');
    expect(Object.keys(body.terminals[0]).sort()).toEqual(
      [
        'closedDate',
        'destinationIds',
        'freshness',
        'hubId',
        'id',
        'lastVerifiedDate',
        'lat',
        'lng',
        'nameAm',
        'nameEn',
        'status',
      ].sort(),
    );
  });

  it('includes hubs, destinations, places and the effective settings (NFR-8.1)', async () => {
    const hub = await createHub({ nameEn: 'DEV Piassa', nameAm: 'ዴቭ ፒያሳ' });
    const d = await createDestination({ nameEn: 'DEV Megenagna' });
    await places.upsertByName({
      nameEn: 'DEV Place',
      nameAm: 'ዴቭ ቦታ',
      type: 'Landmark',
      lat: 9.03,
      lng: 38.75,
    });
    const { body } = await request(app).get('/api/v1/directory');
    expect(body.hubs).toEqual([hub]);
    expect(body.destinations).toEqual([d]);
    expect(body.places[0]).toMatchObject({ nameEn: 'DEV Place', type: 'Landmark', lat: 9.03 });
    expect(body.settings).toEqual({ nearbyRadiusM: 2000, widenedRadiusM: 5000, freshnessDays: 90 });
    expect(Date.parse(body.generatedAt)).not.toBeNaN();
  });

  it('marks a terminal verified more than 90 days ago as MayBeOutdated', async () => {
    const hub = await createHub();
    const d = await createDestination();
    await createTerminal({
      hubId: hub.id,
      destinationIds: [d.id],
      nameEn: 'DEV Fresh',
      lastVerifiedDate: daysAgo(90),
    });
    await createTerminal({
      hubId: hub.id,
      destinationIds: [d.id],
      nameEn: 'DEV Stale',
      lastVerifiedDate: daysAgo(91),
    });
    const { body } = await request(app).get('/api/v1/directory');
    const byName = Object.fromEntries(body.terminals.map((t) => [t.nameEn, t.freshness]));
    expect(byName).toEqual({ 'DEV Fresh': 'Verified', 'DEV Stale': 'MayBeOutdated' });
  });

  it('transfers under 100 KB (gzip) for 500 terminals (T-2.4, NFR-5.1)', async () => {
    const hub = await createHub();
    const d = await createDestination();
    await query(
      `INSERT INTO terminal (name_en, name_am, hub_id, lat, lng, status, last_verified_date, verification_source)
       SELECT 'DEV Terminal number ' || n, 'ዴቭ ተርሚናል ' || n, $1, 9.0 + n / 100000.0, 38.75, 'Active',
              '2026-11-20', 'FieldVisit'
       FROM generate_series(1, 500) AS n`,
      [hub.id],
    );
    await query(
      `INSERT INTO served_destination (terminal_id, destination_id) SELECT id, $1 FROM terminal`,
      [d.id],
    );
    const response = await request(app).get('/api/v1/directory').set('Accept-Encoding', 'gzip');
    expect(response.headers['content-encoding']).toBe('gzip');
    expect(response.body.terminals).toHaveLength(500);
    expect(gzipSync(response.text).length).toBeLessThan(100 * 1024);
  });

  it('sets Cache-Control max-age=300 (NFR-5.5)', async () => {
    const response = await request(app).get('/api/v1/directory');
    expect(response.headers['cache-control']).toBe('public, max-age=300');
  });

  it('shows an admin change on the next load despite the cache', async () => {
    const hub = await createHub();
    const d = await createDestination();
    expect((await request(app).get('/api/v1/directory')).body.terminals).toEqual([]);

    const agent = await signedInAgent(app);
    await agent
      .post('/api/v1/admin/terminals')
      .send(terminalInput({ hubId: hub.id, destinationIds: [d.id] }));
    expect((await request(app).get('/api/v1/directory')).body.terminals).toHaveLength(1);
  });

  it('refuses location parameters in any letter case with 400 (NFR-10.2, risk R1)', async () => {
    for (const key of [
      'lat',
      'lng',
      'lon',
      'latitude',
      'Longitude',
      'position',
      'coords',
      'location',
      'near',
      'LAT',
    ]) {
      const response = await request(app)
        .get('/api/v1/directory')
        .query({ [key]: '9.01' });
      expect(response.status, key).toBe(400);
      expect(response.body.error.code).toBe('BAD_REQUEST');
    }
  });

  it('never sets a cookie on the passenger request', async () => {
    const response = await request(app).get('/api/v1/directory');
    expect(response.headers['set-cookie']).toBeUndefined();
  });
});
