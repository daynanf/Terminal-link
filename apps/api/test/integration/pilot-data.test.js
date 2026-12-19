import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { query } from '../../src/db/pool.js';
import { importPilotData } from '../../src/modules/import/pilotImport.js';
import { setupTestDatabase } from '../helpers/testDb.js';

let testDb;
beforeAll(async () => {
  testDb = await setupTestDatabase();
});
beforeEach(() => testDb.reset());
afterAll(() => testDb.close());

const count = async (table) => (await query(`SELECT count(*)::int AS n FROM ${table}`)).rows[0].n;

const feature = (lng, lat, properties) => ({
  type: 'Feature',
  geometry: { type: 'Point', coordinates: [lng, lat] },
  properties,
});

/** Synthetic DEV data set in the documented file format. */
function pilotData() {
  return {
    hubs: [{ nameEn: 'DEV Piassa', nameAm: 'ዴቭ ፒያሳ' }],
    destinations: [
      { nameEn: 'DEV Megenagna', nameAm: 'ዴቭ መገናኛ' },
      { nameEn: 'DEV Ayat', nameAm: 'ዴቭ አያት' },
    ],
    places: {
      type: 'FeatureCollection',
      features: [
        feature(38.7505, 9.0336, { nameEn: 'DEV Square', nameAm: 'ዴቭ አደባባይ', type: 'Landmark' }),
      ],
    },
    terminals: {
      type: 'FeatureCollection',
      features: [
        feature(38.751, 9.035, {
          nameEn: 'DEV North',
          nameAm: 'ዴቭ ሰሜን',
          hub: 'DEV Piassa',
          status: 'Active',
          lastVerifiedDate: '2026-11-20',
          verificationSource: 'FieldVisit',
          servedDestinations: [{ destination: 'dev megenagna', boardingNoteEn: 'DEV bay 2' }],
        }),
        feature(38.75, 9.032, {
          nameEn: 'DEV Imported',
          nameAm: 'ዴቭ የገባ',
          hub: 'DEV Piassa',
          status: 'Active',
          lastVerifiedDate: '2026-01-01',
          verificationSource: 'OpenDataImport',
          servedDestinations: [{ destination: 'DEV Ayat' }],
        }),
      ],
    },
  };
}

describe('pilot data import (T-1.5)', () => {
  it('imports hubs, destinations, places and terminals with their links', async () => {
    const result = await importPilotData(pilotData());
    expect(result).toEqual({
      errors: [],
      counts: { hubs: 1, destinations: 2, places: 1, terminals: 2 },
    });
    const { rows } = await query(
      `SELECT t.name_en, t.status, t.lat::float8 AS lat, d.name_en AS destination, sd.boarding_note_en
       FROM terminal t JOIN served_destination sd ON sd.terminal_id = t.id
       JOIN destination d ON d.id = sd.destination_id ORDER BY t.name_en`,
    );
    expect(rows).toEqual([
      {
        name_en: 'DEV Imported',
        status: 'Draft',
        lat: 9.032,
        destination: 'DEV Ayat',
        boarding_note_en: null,
      },
      {
        name_en: 'DEV North',
        status: 'Active',
        lat: 9.035,
        destination: 'DEV Megenagna',
        boarding_note_en: 'DEV bay 2',
      },
    ]);
  });

  it('can run twice without creating duplicates', async () => {
    await importPilotData(pilotData());
    await importPilotData(pilotData());
    expect([await count('terminal'), await count('destination'), await count('place')]).toEqual([
      2, 2, 1,
    ]);
  });

  it('writes nothing and reports every problem with file and position', async () => {
    const data = pilotData();
    data.terminals.features[1].properties.hub = 'DEV Unknown Hub';
    data.terminals.features[1].geometry.coordinates = [39.5, 9.0];
    data.destinations[1].nameAm = '';

    const result = await importPilotData(data);
    expect(result.errors).toEqual(
      expect.arrayContaining([
        { file: 'destinations.json', item: 2, field: 'nameAm', messageKey: 'validation.required' },
        { file: 'terminals.geojson', item: 2, field: 'hub', messageKey: 'validation.notFound' },
        {
          file: 'terminals.geojson',
          item: 2,
          field: 'servedDestinations.0.destination',
          messageKey: 'validation.notFound',
        },
        {
          file: 'terminals.geojson',
          item: 2,
          field: 'lng',
          messageKey: 'validation.outsideAddisAbaba',
        },
      ]),
    );
    expect(await count('terminal')).toBe(0);
    expect(await count('hub_area')).toBe(0);
  });

  it('validates without writing in a dry run', async () => {
    const result = await importPilotData(pilotData(), { dryRun: true });
    expect(result.counts.terminals).toBe(2);
    expect(await count('terminal')).toBe(0);
  });

  it('accepts the empty files committed in database/data/pilot', async () => {
    const dir = new URL('../../../../database/data/pilot/', import.meta.url);
    const read = (file) => JSON.parse(readFileSync(fileURLToPath(new URL(file, dir)), 'utf8'));
    const result = await importPilotData({
      hubs: read('hubs.json'),
      destinations: read('destinations.json'),
      terminals: read('terminals.geojson'),
      places: read('places.geojson'),
    });
    expect(result.errors).toEqual([]);
  });
});

describe('development seed (T-1.5)', () => {
  const seed = readFileSync(
    fileURLToPath(new URL('../../../../database/seeds/dev-seed.sql', import.meta.url)),
    'utf8',
  );

  it('loads twice without errors and covers Active, Closed, Draft and outdated terminals', async () => {
    await testDb.db.exec(seed);
    await testDb.db.exec(seed);
    const { rows } = await query(
      `SELECT status, count(*)::int AS n,
              count(*) FILTER (WHERE last_verified_date < current_date - 90)::int AS stale
       FROM terminal GROUP BY status ORDER BY status`,
    );
    expect(rows).toEqual([
      { status: 'Active', n: 6, stale: 1 },
      { status: 'Closed', n: 1, stale: 0 },
      { status: 'Draft', n: 1, stale: 1 },
    ]);
    const names =
      await query(`SELECT name_en FROM terminal UNION ALL SELECT name_en FROM destination
                               UNION ALL SELECT name_en FROM place`);
    expect(names.rows.every((row) => row.name_en.startsWith('DEV '))).toBe(true);
    expect(await count('served_destination')).toBe(14);
  });
});
