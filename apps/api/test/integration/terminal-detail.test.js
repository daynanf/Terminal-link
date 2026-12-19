import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../src/app.js';
import { createLocalDiskStorage } from '../../src/modules/photos/storage/localDiskStorage.js';
import { usePhotoStorage } from '../../src/modules/photos/storage/index.js';
import { setupTestDatabase } from '../helpers/testDb.js';
import { signedInAgent } from '../helpers/admin.js';
import {
  createDestination,
  createHub,
  createPhotoRow,
  createTerminal,
} from '../helpers/factories.js';

let testDb;
let app;
let photoDir;
let hub;
let destination;

beforeAll(async () => {
  testDb = await setupTestDatabase();
  photoDir = mkdtempSync(join(tmpdir(), 'tl-photos-'));
  usePhotoStorage(createLocalDiskStorage(photoDir));
});
beforeEach(async () => {
  await testDb.reset();
  app = createApp();
  hub = await createHub({ nameEn: 'DEV Piassa', nameAm: 'ዴቭ ፒያሳ' });
  destination = await createDestination({ nameEn: 'DEV Megenagna', nameAm: 'ዴቭ መገናኛ' });
});
afterAll(async () => {
  await testDb.close();
  usePhotoStorage(undefined);
  rmSync(photoDir, { recursive: true, force: true });
});

const jpeg = (width = 2000, height = 1500) =>
  sharp({ create: { width, height, channels: 3, background: '#888' } })
    .jpeg()
    .toBuffer();

describe('GET /api/v1/terminals/:id (US-03, T-3.2)', () => {
  it('returns names, hub, destinations with boarding notes, latest photo, dates and source', async () => {
    const id = await createTerminal({
      hubId: hub.id,
      destinationIds: [destination.id],
      nameEn: 'DEV Giorgis',
      locationDescriptionEn: 'DEV behind the church',
    });
    const photoId = await createPhotoRow(id, '2026-11-15');

    const response = await request(app).get(`/api/v1/terminals/${id}`);
    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({
      id,
      nameEn: 'DEV Giorgis',
      nameAm: 'ዴቭ ተርሚናል',
      hub: { id: hub.id, nameEn: 'DEV Piassa', nameAm: 'ዴቭ ፒያሳ' },
      locationDescriptionEn: 'DEV behind the church',
      status: 'Active',
      lastVerifiedDate: '2026-11-20',
      verificationSource: 'FieldVisit',
      servedDestinations: [
        {
          destinationId: destination.id,
          nameEn: 'DEV Megenagna',
          nameAm: 'ዴቭ መገናኛ',
          boardingNoteEn: 'DEV bay 1',
          boardingNoteAm: 'ዴቭ መቆሚያ 1',
        },
      ],
      latestPhoto: { url: `/api/v1/photos/${photoId}`, takenDate: '2026-11-15' },
    });
    expect(['Verified', 'MayBeOutdated']).toContain(response.body.freshness);
  });

  it('returns closedDate for a Closed terminal and a null photo when there is none', async () => {
    const id = await createTerminal({
      hubId: hub.id,
      destinationIds: [destination.id],
      status: 'Closed',
      closedDate: '2026-12-01',
    });
    const { body } = await request(app).get(`/api/v1/terminals/${id}`);
    expect(body).toMatchObject({ status: 'Closed', closedDate: '2026-12-01', latestPhoto: null });
  });

  it('returns 404 for Draft, unknown and malformed ids', async () => {
    const draft = await createTerminal({
      hubId: hub.id,
      destinationIds: [destination.id],
      status: 'Draft',
    });
    for (const path of [
      `/api/v1/terminals/${draft}`,
      '/api/v1/terminals/999',
      '/api/v1/terminals/x',
    ]) {
      expect((await request(app).get(path)).status, path).toBe(404);
    }
  });

  it('refuses location parameters (NFR-10.2)', async () => {
    const id = await createTerminal({ hubId: hub.id, destinationIds: [destination.id] });
    expect((await request(app).get(`/api/v1/terminals/${id}?lat=9&lng=38`)).status).toBe(400);
  });
});

describe('photo upload and delivery (T-3.2)', () => {
  it('uploads, resizes and serves a photo that then appears on the detail card', async () => {
    const id = await createTerminal({ hubId: hub.id, destinationIds: [destination.id] });
    const agent = await signedInAgent(app);

    const uploaded = await agent
      .post(`/api/v1/admin/terminals/${id}/photos`)
      .field('takenDate', '2026-11-30')
      .attach('photo', await jpeg(), { filename: 'site.jpg', contentType: 'image/jpeg' });
    expect(uploaded.status).toBe(201);
    expect(uploaded.body).toMatchObject({
      takenDate: '2026-11-30',
      url: expect.stringMatching(/^\/api\/v1\/photos\/\d+$/),
    });

    const file = await request(app)
      .get(uploaded.body.url)
      .buffer(true)
      .parse((res, done) => {
        const chunks = [];
        res.on('data', (chunk) => chunks.push(chunk));
        res.on('end', () => done(null, Buffer.concat(chunks)));
      });
    expect(file.status).toBe(200);
    expect(file.headers['content-type']).toBe('image/jpeg');
    expect(file.headers['cache-control']).toContain('immutable');
    const meta = await sharp(file.body).metadata();
    expect(Math.max(meta.width, meta.height)).toBe(1600);

    const detail = await request(app).get(`/api/v1/terminals/${id}`);
    expect(detail.body.latestPhoto.url).toBe(uploaded.body.url);

    const list = await agent.get(`/api/v1/admin/terminals/${id}/photos`);
    expect(list.body).toEqual([
      expect.objectContaining({ takenDate: '2026-11-30', width: 1600, height: 1200 }),
    ]);
  });

  it('keeps photos of Draft terminals private', async () => {
    const id = await createTerminal({
      hubId: hub.id,
      destinationIds: [destination.id],
      status: 'Draft',
    });
    const agent = await signedInAgent(app);
    const uploaded = await agent
      .post(`/api/v1/admin/terminals/${id}/photos`)
      .field('takenDate', '2026-11-30')
      .attach('photo', await jpeg(400, 300), { filename: 'a.jpg', contentType: 'image/jpeg' });
    expect((await request(app).get(uploaded.body.url)).status).toBe(404);
    expect((await agent.get(`/api/v1/admin/photos/${uploaded.body.id}`)).status).toBe(200);
  });

  it('validates the date, the file type and the 5 MB limit', async () => {
    const id = await createTerminal({ hubId: hub.id, destinationIds: [destination.id] });
    const agent = await signedInAgent(app);
    const url = `/api/v1/admin/terminals/${id}/photos`;

    const future = await agent
      .post(url)
      .field('takenDate', '2999-01-01')
      .attach('photo', await jpeg(100, 100), { filename: 'a.jpg', contentType: 'image/jpeg' });
    expect(future.body.error.fields).toEqual([
      { field: 'takenDate', messageKey: 'validation.futureDate' },
    ]);

    const text = await agent
      .post(url)
      .field('takenDate', '2026-11-30')
      .attach('photo', Buffer.from('hello'), { filename: 'fake.png', contentType: 'image/png' });
    expect(text.status).toBe(422);
    expect(text.body.error.fields).toEqual([
      { field: 'photo', messageKey: 'validation.photoType' },
    ]);

    const huge = await agent
      .post(url)
      .field('takenDate', '2026-11-30')
      .attach('photo', Buffer.alloc(5 * 1024 * 1024 + 1), {
        filename: 'big.jpg',
        contentType: 'image/jpeg',
      });
    expect(huge.status).toBe(413);
  });

  it('refuses uploads without sign-in and for unknown terminals', async () => {
    const anonymous = await request(app)
      .post('/api/v1/admin/terminals/1/photos')
      .field('takenDate', '2026-11-30');
    expect(anonymous.status).toBe(401);
    const agent = await signedInAgent(app);
    const unknown = await agent
      .post('/api/v1/admin/terminals/999/photos')
      .field('takenDate', '2026-11-30')
      .attach('photo', await jpeg(100, 100), { filename: 'a.jpg', contentType: 'image/jpeg' });
    expect(unknown.status).toBe(404);
  });
});
