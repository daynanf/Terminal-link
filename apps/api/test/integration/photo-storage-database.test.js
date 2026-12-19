import sharp from 'sharp';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../src/app.js';
import { createDatabaseStorage } from '../../src/modules/photos/storage/databaseStorage.js';
import { usePhotoStorage } from '../../src/modules/photos/storage/index.js';
import { signedInAgent } from '../helpers/admin.js';
import { createDestination, createHub, createTerminal } from '../helpers/factories.js';
import { setupTestDatabase } from '../helpers/testDb.js';

const KEY = '0b9c1c5e-6f1d-4b8a-9f0e-2c3d4e5f6a7b.jpg';

let testDb;
let storage;

beforeAll(async () => {
  testDb = await setupTestDatabase();
  storage = createDatabaseStorage();
  usePhotoStorage(storage);
});
beforeEach(() => testDb.reset());
afterAll(async () => {
  usePhotoStorage(undefined);
  await testDb.close();
});

/** Reads a binary response body as a Buffer. */
const binary = (req) =>
  req.buffer(true).parse((res, done) => {
    const chunks = [];
    res.on('data', (chunk) => chunks.push(chunk));
    res.on('end', () => done(null, Buffer.concat(chunks)));
  });

describe('database photo storage (T-2.6, PHOTO_STORAGE=database)', () => {
  it('saves, reads, replaces and removes a photo', async () => {
    await storage.save(KEY, Buffer.from('first'));
    expect((await storage.read(KEY)).toString()).toBe('first');

    await storage.save(KEY, Buffer.from('second'));
    const read = await storage.read(KEY);
    expect(Buffer.isBuffer(read)).toBe(true);
    expect(read.toString()).toBe('second');

    await storage.remove(KEY);
    expect(await storage.read(KEY)).toBeNull();
  });

  it('returns null for a photo that does not exist', async () => {
    expect(await storage.read(KEY)).toBeNull();
  });

  it('refuses keys the server did not generate', async () => {
    await expect(storage.save('../../etc/passwd', Buffer.from('x'))).rejects.toThrow(/Unsafe/);
    await expect(storage.read("x'; DROP TABLE photo_file; --")).rejects.toThrow(/Unsafe/);
  });

  it('stores an uploaded photo in the database and serves it to passengers', async () => {
    const app = createApp();
    const hub = await createHub({ nameEn: 'DEV Piassa', nameAm: 'ዴቭ ፒያሳ' });
    const destination = await createDestination({ nameEn: 'DEV Ayat', nameAm: 'ዴቭ አያት' });
    const terminalId = await createTerminal({ hubId: hub.id, destinationIds: [destination.id] });
    const photo = await sharp({
      create: { width: 2400, height: 1800, channels: 3, background: '#777' },
    })
      .jpeg()
      .toBuffer();

    const agent = await signedInAgent(app);
    const uploaded = await agent
      .post(`/api/v1/admin/terminals/${terminalId}/photos`)
      .field('takenDate', '2026-11-30')
      .attach('photo', photo, { filename: 'site.jpg', contentType: 'image/jpeg' });
    expect(uploaded.status).toBe(201);

    const { rows } = await testDb.db.query(
      'SELECT octet_length(data)::int AS bytes FROM photo_file',
    );
    expect(rows).toHaveLength(1);

    const served = await binary(request(app).get(uploaded.body.url));
    expect(served.status).toBe(200);
    expect(served.headers['content-type']).toBe('image/jpeg');
    expect(served.body.length).toBe(rows[0].bytes);
    const { width, height } = await sharp(served.body).metadata();
    expect(Math.max(width, height)).toBe(1600);
  });
});
