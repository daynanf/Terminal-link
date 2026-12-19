/**
 * Entity access for Destination (names in Amharic and English).
 * Owner: T-1.1 (Hubeib Endris).
 */
import { query } from '../../db/pool.js';

const COLUMNS = `id, name_en AS "nameEn", name_am AS "nameAm"`;

export async function findAll() {
  const { rows } = await query(`SELECT ${COLUMNS} FROM destination ORDER BY name_en`);
  return rows;
}

export async function findByNameEn(nameEn) {
  const { rows } = await query(
    `SELECT ${COLUMNS} FROM destination WHERE lower(name_en) = lower($1)`,
    [nameEn],
  );
  return rows[0] ?? null;
}

/** Returns which of `ids` exist, so callers can name the missing ones. */
export async function findExistingIds(ids) {
  if (ids.length === 0) return [];
  const { rows } = await query('SELECT id FROM destination WHERE id = ANY($1::int[])', [ids]);
  return rows.map((row) => row.id);
}

export async function create({ nameEn, nameAm }, db = { query }) {
  const { rows } = await db.query(
    `INSERT INTO destination (name_en, name_am) VALUES ($1, $2) RETURNING ${COLUMNS}`,
    [nameEn, nameAm],
  );
  return rows[0];
}

/** Inserts or updates by English name (used by imports). */
export async function upsertByName({ nameEn, nameAm }, db = { query }) {
  const { rows } = await db.query(
    `INSERT INTO destination (name_en, name_am) VALUES ($1, $2)
     ON CONFLICT (lower(name_en)) DO UPDATE SET name_am = EXCLUDED.name_am
     RETURNING ${COLUMNS}`,
    [nameEn, nameAm],
  );
  return rows[0];
}
