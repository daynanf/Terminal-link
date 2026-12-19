/**
 * Entity access for Place, the gazetteer used for search without location (US-05).
 * Owner: T-5.1 (Hubeib Endris). Places are loaded with the pilot import in Sprint 1.
 */
import { query } from '../../db/pool.js';

const COLUMNS = `id, name_en AS "nameEn", name_am AS "nameAm", type, lat::float8 AS lat, lng::float8 AS lng`;

export async function findAll() {
  const { rows } = await query(`SELECT ${COLUMNS} FROM place ORDER BY name_en`);
  return rows;
}

/** Inserts or updates by English name (used by imports). */
export async function upsertByName(place, db = { query }) {
  const { rows } = await db.query(
    `INSERT INTO place (name_en, name_am, type, lat, lng) VALUES ($1, $2, $3, $4, $5)
     ON CONFLICT (lower(name_en)) DO UPDATE
       SET name_am = EXCLUDED.name_am, type = EXCLUDED.type, lat = EXCLUDED.lat, lng = EXCLUDED.lng
     RETURNING ${COLUMNS}`,
    [place.nameEn, place.nameAm, place.type, place.lat, place.lng],
  );
  return rows[0];
}
