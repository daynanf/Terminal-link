/**
 * Photo storage in PostgreSQL, table photo_file (PHOTO_STORAGE=database). Used on free hosting,
 * where the API server's disk does not survive a restart: the photos then live in the same database
 * as the terminals, and a database backup includes them.
 */
import { query } from '../../../db/pool.js';
import { assertSafeKey } from './photoKeys.js';

/** @param {{ query: typeof query }} [db]  injectable for tests */
export function createDatabaseStorage(db = { query }) {
  return {
    async save(key, data) {
      await db.query(
        `INSERT INTO photo_file (storage_key, data) VALUES ($1, $2)
         ON CONFLICT (storage_key) DO UPDATE SET data = EXCLUDED.data`,
        [assertSafeKey(key), data],
      );
    },
    async read(key) {
      const { rows } = await db.query('SELECT data FROM photo_file WHERE storage_key = $1', [
        assertSafeKey(key),
      ]);
      // node-postgres returns a Buffer; other drivers (PGlite in tests) a Uint8Array.
      return rows[0] ? Buffer.from(rows[0].data) : null;
    },
    async remove(key) {
      await db.query('DELETE FROM photo_file WHERE storage_key = $1', [assertSafeKey(key)]);
    },
  };
}
