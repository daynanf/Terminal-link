/**
 * Entity access for Terminal and ServedDestination (SRS Table 3.20, Figure 3.5).
 * The ONLY file that writes SQL for these tables. Owner: T-1.1 (Hubeib Endris).
 *
 * Rows are returned in the API's camelCase shape; dates as 'YYYY-MM-DD' text, coordinates as numbers.
 */
import { query, withTransaction } from '../../db/pool.js';

const TERMINAL_COLUMNS = `
  t.id,
  t.name_en AS "nameEn",
  t.name_am AS "nameAm",
  t.hub_id AS "hubId",
  t.lat::float8 AS lat,
  t.lng::float8 AS lng,
  t.location_description_en AS "locationDescriptionEn",
  t.location_description_am AS "locationDescriptionAm",
  t.status,
  t.closed_date::text AS "closedDate",
  t.last_verified_date::text AS "lastVerifiedDate",
  t.verification_source AS "verificationSource",
  t.verification_reference AS "verificationReference"`;

const SERVED_DESTINATIONS = `
  COALESCE((
    SELECT json_agg(json_build_object(
             'destinationId', d.id,
             'nameEn', d.name_en,
             'nameAm', d.name_am,
             'boardingNoteEn', sd.boarding_note_en,
             'boardingNoteAm', sd.boarding_note_am)
           ORDER BY d.name_en)
    FROM served_destination sd JOIN destination d ON d.id = sd.destination_id
    WHERE sd.terminal_id = t.id), '[]'::json) AS "servedDestinations"`;

/** All terminals (any status) for the admin list, with the hub name. */
export async function findAllForAdmin() {
  const { rows } = await query(
    `SELECT ${TERMINAL_COLUMNS}, h.name_en AS "hubNameEn", h.name_am AS "hubNameAm"
     FROM terminal t JOIN hub_area h ON h.id = t.hub_id
     ORDER BY t.name_en`,
  );
  return rows;
}

/** One terminal of any status with its served destinations, or null. */
export async function findById(terminalId) {
  const { rows } = await query(
    `SELECT ${TERMINAL_COLUMNS}, ${SERVED_DESTINATIONS} FROM terminal t WHERE t.id = $1`,
    [terminalId],
  );
  return rows[0] ?? null;
}

/**
 * Active and Closed terminals (never Draft) with the ids of the destinations they serve (T-2.4).
 * Only public fields.
 */
export async function findPublicSummaries() {
  const { rows } = await query(
    `SELECT t.id, t.name_en AS "nameEn", t.name_am AS "nameAm", t.hub_id AS "hubId",
            t.lat::float8 AS lat, t.lng::float8 AS lng, t.status,
            t.closed_date::text AS "closedDate", t.last_verified_date::text AS "lastVerifiedDate",
            COALESCE((SELECT json_agg(sd.destination_id ORDER BY sd.destination_id)
                      FROM served_destination sd WHERE sd.terminal_id = t.id), '[]'::json)
              AS "destinationIds"
     FROM terminal t
     WHERE t.status IN ('Active', 'Closed')
     ORDER BY t.id`,
  );
  return rows;
}

/** Public detail of an Active or Closed terminal (T-3.2): hub, destinations, photos (newest first). */
export async function findPublicDetailById(terminalId) {
  const { rows } = await query(
    `SELECT ${TERMINAL_COLUMNS}, ${SERVED_DESTINATIONS},
            json_build_object('id', h.id, 'nameEn', h.name_en, 'nameAm', h.name_am) AS hub,
            COALESCE((SELECT json_agg(json_build_object('id', p.id, 'takenDate', p.taken_date::text)
                                      ORDER BY p.taken_date DESC, p.id DESC)
                      FROM site_photo p WHERE p.terminal_id = t.id), '[]'::json) AS photos
     FROM terminal t JOIN hub_area h ON h.id = t.hub_id
     WHERE t.id = $1 AND t.status IN ('Active', 'Closed')`,
    [terminalId],
  );
  return rows[0] ?? null;
}

/** Id of the terminal with this English name (case-insensitive), or null. */
export async function findIdByNameEn(nameEn, db = { query }) {
  const { rows } = await db.query('SELECT id FROM terminal WHERE lower(name_en) = lower($1)', [
    nameEn,
  ]);
  return rows[0]?.id ?? null;
}

const terminalValues = (t) => [
  t.nameEn,
  t.nameAm,
  t.hubId,
  t.lat,
  t.lng,
  t.locationDescriptionEn,
  t.locationDescriptionAm,
  t.status,
  t.closedDate,
  t.lastVerifiedDate,
  t.verificationSource,
  t.verificationReference,
];

async function replaceServedDestinations(client, terminalId, servedDestinations) {
  await client.query('DELETE FROM served_destination WHERE terminal_id = $1', [terminalId]);
  for (const sd of servedDestinations) {
    await client.query(
      `INSERT INTO served_destination (terminal_id, destination_id, boarding_note_en, boarding_note_am)
       VALUES ($1, $2, $3, $4)`,
      [terminalId, sd.destinationId, sd.boardingNoteEn ?? null, sd.boardingNoteAm ?? null],
    );
  }
}

async function insertWith(client, terminal) {
  const { rows } = await client.query(
    `INSERT INTO terminal (name_en, name_am, hub_id, lat, lng, location_description_en,
       location_description_am, status, closed_date, last_verified_date, verification_source,
       verification_reference)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
     RETURNING id`,
    terminalValues(terminal),
  );
  await replaceServedDestinations(client, rows[0].id, terminal.servedDestinations);
  return rows[0].id;
}

async function updateWith(client, terminalId, terminal) {
  const { rowCount } = await client.query(
    `UPDATE terminal SET name_en = $1, name_am = $2, hub_id = $3, lat = $4, lng = $5,
       location_description_en = $6, location_description_am = $7, status = $8, closed_date = $9,
       last_verified_date = $10, verification_source = $11, verification_reference = $12,
       updated_at = now()
     WHERE id = $13`,
    [...terminalValues(terminal), terminalId],
  );
  if (rowCount === 0) return false;
  await replaceServedDestinations(client, terminalId, terminal.servedDestinations);
  return true;
}

/** Inserts terminal + served destinations in one transaction. Returns the new id. */
export function create(terminal) {
  return withTransaction((client) => insertWith(client, terminal));
}

/** Updates terminal + replaces served destinations in one transaction. False if not found. */
export function update(terminalId, terminal) {
  return withTransaction((client) => updateWith(client, terminalId, terminal));
}

/** Import helper: insert or update by English name inside the caller's transaction. */
export async function upsertByName(terminal, client) {
  const id = await findIdByNameEn(terminal.nameEn, client);
  if (id === null) return { id: await insertWith(client, terminal), created: true };
  await updateWith(client, id, terminal);
  return { id, created: false };
}
