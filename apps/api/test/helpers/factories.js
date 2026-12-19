/**
 * Builders for test data. Every name starts with "DEV" (team rule: test data must never look real).
 */
import * as hubs from '../../src/modules/hubs/hubs.repository.js';
import * as destinations from '../../src/modules/destinations/destinations.repository.js';
import * as terminals from '../../src/modules/terminals/terminals.repository.js';
import { query } from '../../src/db/pool.js';

let counter = 0;
const next = () => (counter += 1);

export const createHub = (overrides = {}) =>
  hubs.upsertByName({ nameEn: `DEV Hub ${next()}`, nameAm: 'ዴቭ ማዕከል', ...overrides });

export const createDestination = (overrides = {}) =>
  destinations.create({ nameEn: `DEV Destination ${next()}`, nameAm: 'ዴቭ መድረሻ', ...overrides });

/** A valid terminal input (as accepted by validateTerminalInput) for the given hub/destinations. */
export function terminalInput({ hubId, destinationIds, ...overrides }) {
  return {
    nameEn: `DEV Terminal ${next()}`,
    nameAm: 'ዴቭ ተርሚናል',
    hubId,
    lat: 9.03,
    lng: 38.75,
    locationDescriptionEn: null,
    locationDescriptionAm: null,
    status: 'Active',
    closedDate: null,
    lastVerifiedDate: '2026-11-20',
    verificationSource: 'FieldVisit',
    verificationReference: null,
    servedDestinations: destinationIds.map((destinationId) => ({
      destinationId,
      boardingNoteEn: 'DEV bay 1',
      boardingNoteAm: 'ዴቭ መቆሚያ 1',
    })),
    ...overrides,
  };
}

/** Inserts a terminal straight through the repository and returns its id. */
export const createTerminal = (options) => terminals.create(terminalInput(options));

/** Adds a site_photo row (no file) for detail tests. */
export async function createPhotoRow(terminalId, takenDate, storageKey = `dev-${next()}.jpg`) {
  const { rows } = await query(
    `INSERT INTO site_photo (terminal_id, storage_key, content_type, width, height, taken_date)
     VALUES ($1, $2, 'image/jpeg', 800, 600, $3) RETURNING id`,
    [terminalId, storageKey, takenDate],
  );
  return rows[0].id;
}
