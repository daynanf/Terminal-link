import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { migrationFiles, readMigration, setupTestDatabase } from '../helpers/testDb.js';

describe('database migrations (T-1.1, T-1.4, T-5.1)', () => {
  let testDb;
  beforeAll(async () => {
    testDb = await setupTestDatabase();
  });
  afterAll(() => testDb.close());

  it('creates every table', async () => {
    const { rows } = await testDb.db.query(
      `SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' ORDER BY 1`,
    );
    expect(rows.map((row) => row.table_name)).toEqual([
      'admin_account',
      'destination',
      'hub_area',
      'photo_file',
      'place',
      'served_destination',
      'session',
      'site_photo',
      'terminal',
    ]);
  });

  it('enforces the Terminal data dictionary in the database itself', async () => {
    const { db } = testDb;
    await db.query(`INSERT INTO hub_area (name_en, name_am) VALUES ('DEV Hub', 'ዴቭ ማዕከል')`);
    const insert = (status, closedDate, source, lat = 9.03) =>
      db.query(
        `INSERT INTO terminal (name_en, name_am, hub_id, lat, lng, status, closed_date,
           last_verified_date, verification_source)
         VALUES ($1, 'ዴቭ', 1, $2, 38.75, $3, $4, '2026-11-01', $5)`,
        [`DEV ${Math.random()}`, lat, status, closedDate, source],
      );

    await expect(insert('Active', null, 'FieldVisit')).resolves.toBeDefined();
    await expect(insert('Open', null, 'FieldVisit')).rejects.toThrow();
    await expect(insert('Closed', null, 'FieldVisit')).rejects.toThrow(); // closed_date required
    await expect(insert('Active', '2026-11-02', 'FieldVisit')).rejects.toThrow();
    await expect(insert('Active', null, 'OpenDataImport')).rejects.toThrow(); // must be Draft
    await expect(insert('Draft', null, 'OpenDataImport')).resolves.toBeDefined();
    await expect(insert('Active', null, 'FieldVisit', 9.5)).rejects.toThrow(); // outside Addis
  });

  it('can undo every migration in reverse order', async () => {
    const { db } = testDb;
    for (const file of [...migrationFiles()].reverse()) {
      await db.exec(readMigration(file).down);
    }
    const { rows } = await db.query(
      `SELECT count(*)::int AS n FROM information_schema.tables WHERE table_schema = 'public'`,
    );
    expect(rows[0].n).toBe(0);
  });
});
