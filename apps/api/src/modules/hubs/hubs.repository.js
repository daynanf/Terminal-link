/**
 * Entity access for HubArea: the pilot hubs. Hubs are DATA, not code (NFR-8.2).
 * Owner: T-1.1 (Hubeib Endris).
 */
import { query } from '../../db/pool.js';

/** @returns {Promise<Array<{ id: number, nameEn: string, nameAm: string }>>} */
export async function findAll() {
  const { rows } = await query(
    `SELECT id, name_en AS "nameEn", name_am AS "nameAm" FROM hub_area ORDER BY name_en`,
  );
  return rows;
}

export async function exists(hubId) {
  const { rows } = await query('SELECT 1 FROM hub_area WHERE id = $1', [hubId]);
  return rows.length > 0;
}

/** Inserts a hub or returns the existing one with the same English name (used by imports). */
export async function upsertByName({ nameEn, nameAm }, db = { query }) {
  const { rows } = await db.query(
    `INSERT INTO hub_area (name_en, name_am) VALUES ($1, $2)
     ON CONFLICT (lower(name_en)) DO UPDATE SET name_am = EXCLUDED.name_am
     RETURNING id, name_en AS "nameEn", name_am AS "nameAm"`,
    [nameEn, nameAm],
  );
  return rows[0];
}
