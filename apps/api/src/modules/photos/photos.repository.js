/**
 * Entity access for SitePhoto rows (the files themselves live in photo storage).
 * Owner: T-3.2 (Gebremariam Godad).
 */
import { query } from '../../db/pool.js';

export async function create({ terminalId, storageKey, contentType, width, height, takenDate }) {
  const { rows } = await query(
    `INSERT INTO site_photo (terminal_id, storage_key, content_type, width, height, taken_date)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING id, taken_date::text AS "takenDate"`,
    [terminalId, storageKey, contentType, width, height, takenDate],
  );
  return rows[0];
}

/** Photo with the status of its terminal, so public delivery can hide Draft terminals. */
export async function findById(photoId) {
  const { rows } = await query(
    `SELECT p.id, p.storage_key AS "storageKey", p.content_type AS "contentType", t.status AS "terminalStatus"
     FROM site_photo p JOIN terminal t ON t.id = p.terminal_id
     WHERE p.id = $1`,
    [photoId],
  );
  return rows[0] ?? null;
}

/**
 * Deletes one photo of one terminal.
 * @returns {Promise<string | null>} its storage key (to delete the file), or null if not found
 */
export async function removeFromTerminal(terminalId, photoId) {
  const { rows } = await query(
    `DELETE FROM site_photo WHERE id = $1 AND terminal_id = $2 RETURNING storage_key AS "storageKey"`,
    [photoId, terminalId],
  );
  return rows[0]?.storageKey ?? null;
}

export async function findByTerminal(terminalId) {
  const { rows } = await query(
    `SELECT id, taken_date::text AS "takenDate", width, height
     FROM site_photo WHERE terminal_id = $1 ORDER BY taken_date DESC, id DESC`,
    [terminalId],
  );
  return rows;
}
