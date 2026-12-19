/**
 * Imports the pilot data files in database/data/pilot into PostgreSQL.
 *   npm run db:import -- --dry-run     validate only, write nothing
 *   npm run db:import                  insert / update (matched by English name)
 *   npm run db:import -- --dir <path>  use another folder with the same four files
 *
 * Owners: T-1.5 (Biniam Wale); places T-5.1 (Hubeib Endris).
 *
 * Files (UTF-8; GeoJSON coordinates are [longitude, latitude]):
 *   hubs.json          [{ "nameEn": "...", "nameAm": "..." }]
 *   destinations.json  [{ "nameEn": "...", "nameAm": "..." }]
 *   terminals.geojson  FeatureCollection of Points; properties: nameEn, nameAm, hub (English hub name),
 *                      locationDescriptionEn/Am, status, closedDate, lastVerifiedDate (YYYY-MM-DD),
 *                      verificationSource ("FieldVisit" | "OpenDataImport"),
 *                      servedDestinations: [{ destination (English name), boardingNoteEn, boardingNoteAm }]
 *   places.geojson     FeatureCollection of Points; properties: nameEn, nameAm, type (Neighbourhood | Landmark)
 *
 * data/pilot holds ONLY real field data (team commitment, Agile spec §6.4). Open data lives apart in
 * data/open-data (built by open-data/build-open-data.js) and always imports as Draft (FR27).
 */
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';

const envFile = fileURLToPath(new URL('../../.env', import.meta.url));
if (existsSync(envFile)) process.loadEnvFile(envFile);

const { values } = parseArgs({
  options: { 'dry-run': { type: 'boolean', default: false }, dir: { type: 'string' } },
});
const directory = values.dir
  ? resolve(values.dir)
  : fileURLToPath(new URL('../data/pilot', import.meta.url));

function readJson(file, fallback) {
  const path = join(directory, file);
  return existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : fallback;
}

const data = {
  hubs: readJson('hubs.json', []),
  destinations: readJson('destinations.json', []),
  terminals: readJson('terminals.geojson', { features: [] }),
  places: readJson('places.geojson', { features: [] }),
};

// Imported after the environment is loaded, because the API reads its configuration on import.
const { importPilotData } = await import('@terminallink/api/pilot-import');
const { closePool } = await import('@terminallink/api/db');

try {
  const { errors, counts } = await importPilotData(data, { dryRun: values['dry-run'] });
  if (errors.length > 0) {
    console.error(`Nothing was imported. ${errors.length} problem(s):`);
    for (const e of errors) console.error(`  ${e.file} #${e.item}: ${e.field} -> ${e.messageKey}`);
    process.exitCode = 1;
  } else {
    const summary = Object.entries(counts)
      .map(([name, n]) => `${n} ${name}`)
      .join(', ');
    console.log(
      `${values['dry-run'] ? 'Valid (dry run, nothing written)' : 'Imported'}: ${summary}.`,
    );
  }
} finally {
  await closePool();
}
