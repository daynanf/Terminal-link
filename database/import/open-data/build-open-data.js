/**
 * Builds Draft terminals, destinations, hubs and places for the pilot area from open data, in the
 * format of the pilot import (import-pilot-data.js). Owner: T-1.5.
 *
 *   npm run db:build-open-data              use the downloaded copy in database/data/open-data/raw
 *   npm run db:build-open-data -- --refresh download the sources again first
 *   npm run db:import -- --dir database/data/open-data
 *
 * Sources (both ODbL, "© OpenStreetMap contributors", already credited on every map):
 *   - AddisMap Transit GTFS (github.com/AddisMap/AddisMapTransit-gtfs), built from OpenStreetMap:
 *     each minibus trip's first stop is a boarding point, its headsign a destination.
 *   - OpenStreetMap taxi ranks near the hubs (Overpass API), chosen in names.js.
 *   - OpenStreetMap neighbourhoods and light-rail stations with English and Amharic names (places).
 *
 * Everything is imported as verificationSource OpenDataImport, so every terminal is a Draft that
 * passengers never see until a field visit verifies it (FR27, BR-15). Nothing here is a field
 * observation: the team still visits each terminal before it goes Active.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { format, resolveConfig } from 'prettier';
import { ADDIS_ABABA_BBOX, todayInAddisAbaba } from '@terminallink/shared';
import {
  DESTINATIONS,
  HUBS,
  HUB_RADIUS_M,
  MERGE_DISTANCE_M,
  ORIGINS,
  OSM_RANKS,
  PLACE_RADIUS_M,
} from './names.js';

const OUT_DIR = fileURLToPath(new URL('../../data/open-data/', import.meta.url));
const RAW_DIR = `${OUT_DIR}raw/`; // git-ignored download cache
const GTFS_BASE = 'https://raw.githubusercontent.com/AddisMap/AddisMapTransit-gtfs/main/';
const GTFS_FILES = ['routes.txt', 'trips.txt', 'stop_times.txt', 'stops.txt'];
const OVERPASS = [
  'https://overpass-api.de/api/interpreter',
  'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
];
const HEADERS = { 'User-Agent': 'TerminalLink open-data builder' };

const { values } = parseArgs({ options: { refresh: { type: 'boolean', default: false } } });

// ---------------------------------------------------------------------------------------------
// Download

/** Public Overpass servers are often busy: try each, three rounds, 20 s apart. */
async function overpass(query) {
  for (let round = 1; round <= 3; round++) {
    for (const url of OVERPASS) {
      const response = await fetch(url, {
        method: 'POST',
        headers: { ...HEADERS, 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ data: query }),
      }).catch(() => null);
      const text = response?.ok ? (await response.text()).trimStart() : '';
      if (text.startsWith('{')) return JSON.parse(text);
      console.warn(`Overpass ${url} is busy (${response?.status ?? 'no response'}).`);
    }
    if (round < 3) await new Promise((resolve) => setTimeout(resolve, 20_000));
  }
  throw new Error('No Overpass server answered. Try again in a few minutes.');
}

async function download() {
  mkdirSync(RAW_DIR, { recursive: true });
  for (const file of GTFS_FILES) {
    const response = await fetch(GTFS_BASE + file, { headers: HEADERS });
    if (!response.ok) throw new Error(`Could not download ${file}: HTTP ${response.status}`);
    writeFileSync(RAW_DIR + file, await response.text());
  }
  const { minLat, minLng, maxLat, maxLng } = ADDIS_ABABA_BBOX;
  const box = `(${minLat},${minLng},${maxLat},${maxLng})`;
  const ids = Object.keys(OSM_RANKS).map((id) => id.split('/')[1]);
  const ranks = await overpass(`[out:json][timeout:60];node(id:${ids.join(',')});out;`);
  writeFileSync(`${RAW_DIR}osm-ranks.json`, JSON.stringify(ranks));
  const places = await overpass(
    `[out:json][timeout:90];(nwr["place"~"^(suburb|neighbourhood|quarter)$"]${box};` +
      `node["railway"="station"]${box};node["public_transport"="station"]["light_rail"="yes"]${box};);out center tags;`,
  );
  writeFileSync(`${RAW_DIR}osm-places.json`, JSON.stringify(places));
  const retrieved = todayInAddisAbaba();
  writeFileSync(`${RAW_DIR}meta.json`, JSON.stringify({ retrieved }, null, 2));
}

// ---------------------------------------------------------------------------------------------
// Helpers

/** Small CSV reader for GTFS files (quoted fields, "" escapes). */
function readCsv(file) {
  const [header, ...rows] = readFileSync(RAW_DIR + file, 'utf8')
    .trim()
    .split(/\r?\n/);
  const split = (line) => {
    const cells = [];
    let cell = '';
    let quoted = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"' && quoted && line[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') quoted = !quoted;
      else if (ch === ',' && !quoted) {
        cells.push(cell);
        cell = '';
      } else cell += ch;
    }
    cells.push(cell);
    return cells;
  };
  const columns = split(header.replace(/^\uFEFF/, ''));
  return rows.map((row) => Object.fromEntries(split(row).map((v, i) => [columns[i], v])));
}

/** Distance in metres (equirectangular; exact enough within a city). */
function distance(a, b) {
  const k = Math.PI / 180;
  const x = (b.lng - a.lng) * k * Math.cos(((a.lat + b.lat) / 2) * k);
  const y = (b.lat - a.lat) * k;
  return Math.sqrt(x * x + y * y) * 6_371_000;
}

const round6 = (n) => Math.round(n * 1e6) / 1e6;
const nearestHub = (point) =>
  HUBS.map((hub) => ({ hub, metres: distance(point, hub) })).sort((a, b) => a.metres - b.metres)[0];

const problems = [];
const destinationByVariant = new Map();
for (const [nameEn, { variants = [] }] of Object.entries(DESTINATIONS)) {
  for (const name of [nameEn, ...variants]) destinationByVariant.set(name.toLowerCase(), nameEn);
}
function destination(name) {
  const canonical = destinationByVariant.get(name.trim().toLowerCase());
  if (!canonical)
    problems.push(`Unknown destination "${name}": add it to DESTINATIONS in names.js`);
  return canonical;
}
function origin(name) {
  const entry = ORIGINS[name.trim()];
  if (!entry) problems.push(`Unknown boarding point "${name}": add it to ORIGINS in names.js`);
  return entry;
}

const ETHIOPIC = /[ሀ-፿]/;
const LATIN = /[A-Za-z]/;

// ---------------------------------------------------------------------------------------------
// Boarding points

function rankCandidates() {
  const nodes = new Map(
    JSON.parse(readFileSync(`${RAW_DIR}osm-ranks.json`, 'utf8')).elements.map((e) => [
      `${e.type}/${e.id}`,
      e,
    ]),
  );
  return Object.entries(OSM_RANKS).flatMap(([id, rank]) => {
    const node = nodes.get(id);
    if (!Number.isFinite(node?.lat) || !Number.isFinite(node?.lon)) {
      console.warn(`OpenStreetMap ${id} no longer exists: left out.`);
      return [];
    }
    return [
      {
        point: { lat: node.lat, lng: node.lon },
        origin: origin(rank.origin),
        destinations: rank.to.map(destination),
        osm: [id],
        routes: [],
      },
    ];
  });
}

function gtfsCandidates() {
  const routes = new Map(
    readCsv('routes.txt')
      .filter((route) => route.route_long_name.includes('(Minibus)'))
      .map((route) => [route.route_id, route]),
  );
  const stops = new Map(readCsv('stops.txt').map((stop) => [stop.stop_id, stop]));
  const firstStop = new Map();
  for (const row of readCsv('stop_times.txt')) {
    const current = firstStop.get(row.trip_id);
    if (!current || Number(row.stop_sequence) < Number(current.stop_sequence))
      firstStop.set(row.trip_id, row);
  }

  const byStop = new Map();
  for (const trip of readCsv('trips.txt')) {
    const route = routes.get(trip.route_id);
    const stop = stops.get(firstStop.get(trip.trip_id)?.stop_id);
    if (!route || !stop || !trip.trip_headsign) continue;
    const point = { lat: Number(stop.stop_lat), lng: Number(stop.stop_lon) };
    if (nearestHub(point).metres > HUB_RADIUS_M) continue;
    const entry = byStop.get(stop.stop_id) ?? {
      point,
      name: stop.stop_name,
      heads: [],
      routes: [],
      osm: [stop.stop_id],
    };
    entry.heads.push(trip.trip_headsign);
    entry.routes.push(route.route_short_name);
    byStop.set(stop.stop_id, entry);
  }

  return [...byStop.values()].map((entry) => {
    const from = origin(entry.name);
    return {
      point: entry.point,
      origin: from,
      // A trip that ends where it starts (by name) adds nothing for the passenger.
      destinations: entry.heads.map(destination).filter((d) => d && d !== from?.en),
      osm: entry.osm,
      routes: entry.routes,
    };
  });
}

/** One terminal per physical boarding point: close points with a common destination merge. */
function mergeCandidates(candidates) {
  const terminals = [];
  for (const candidate of candidates) {
    const twin = terminals.find(
      (t) =>
        distance(t.point, candidate.point) <= MERGE_DISTANCE_M &&
        t.destinations.some((d) => candidate.destinations.includes(d)),
    );
    if (twin) {
      twin.destinations.push(...candidate.destinations);
      twin.osm.push(...candidate.osm);
      twin.routes.push(...candidate.routes);
    } else terminals.push({ ...candidate });
  }
  for (const t of terminals) {
    t.destinations = [...new Set(t.destinations)];
    t.osm = [...new Set(t.osm)];
    t.routes = [...new Set(t.routes)].sort();
  }
  return terminals.filter((t) => t.destinations.length > 0);
}

function nameOf(from, destinations) {
  const am = destinations.map((d) => DESTINATIONS[d].am);
  const listEn = (names) =>
    names.length > 3
      ? `${names.slice(0, 2).join(', ')} and others`
      : names.length === 1
        ? names[0]
        : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`;
  const listAm = (names) =>
    names.length > 3
      ? `${names.slice(0, 2).join('፣ ')} እና ሌሎች`
      : names.length === 1
        ? names[0]
        : `${names.slice(0, -1).join('፣ ')} እና ${names.at(-1)}`;
  return { nameEn: `${from.en} to ${listEn(destinations)}`, nameAm: `${from.am} ወደ ${listAm(am)}` };
}

function describe(terminal) {
  const routes = terminal.routes.length
    ? ` AddisMap minibus routes ${terminal.routes.slice(0, 8).join(', ')}${terminal.routes.length > 8 ? ' …' : ''}.`
    : '';
  return `Open data, not yet visited: OpenStreetMap ${terminal.osm.slice(0, 4).join(', ')}.${routes} Confirm the boarding spot on site.`;
}

// ---------------------------------------------------------------------------------------------
// Places

function buildPlaces() {
  const elements = JSON.parse(readFileSync(`${RAW_DIR}osm-places.json`, 'utf8')).elements;
  const seen = new Set();
  // The same place is often mapped twice with different English spellings (Gojam / Gojjam
  // Berenda); the Amharic name without spaces catches most of those.
  const amKey = (name) => name.replace(/\s+|አካባቢ$/g, '');
  const features = [];
  // Neighbourhoods first, so a station does not take a neighbourhood's name.
  const ordered = [...elements].sort((a, b) => Number(!a.tags.place) - Number(!b.tags.place));
  for (const element of ordered) {
    const tags = element.tags ?? {};
    const nameEn = tags['name:en'] ?? (LATIN.test(tags.name ?? '') ? tags.name : null);
    const nameAm = tags['name:am'] ?? (ETHIOPIC.test(tags.name ?? '') ? tags.name : null);
    // Skip names that mix scripts ("ቢስ መብራት / Biss Meberat"): they need a person to split them.
    if (!nameEn || !nameAm || !ETHIOPIC.test(nameAm) || LATIN.test(nameAm) || ETHIOPIC.test(nameEn))
      continue;
    const c = element.center ?? element;
    const point = { lat: round6(c.lat), lng: round6(c.lon) };
    if (nearestHub(point).metres > PLACE_RADIUS_M) continue;
    if (seen.has(nameEn.toLowerCase()) || seen.has(amKey(nameAm))) continue;
    seen.add(nameEn.toLowerCase());
    seen.add(amKey(nameAm));
    features.push({
      type: 'Feature',
      geometry: { type: 'Point', coordinates: [point.lng, point.lat] },
      properties: {
        nameEn: nameEn.trim(),
        nameAm: nameAm.trim(),
        type: tags.place ? 'Neighbourhood' : 'Landmark',
        source: `OpenStreetMap ${element.type}/${element.id}`,
      },
    });
  }
  return features.sort((a, b) => a.properties.nameEn.localeCompare(b.properties.nameEn));
}

// ---------------------------------------------------------------------------------------------

if (values.refresh || !existsSync(`${RAW_DIR}meta.json`)) {
  console.log('Downloading AddisMap GTFS and OpenStreetMap data…');
  await download();
}
const { retrieved } = JSON.parse(readFileSync(`${RAW_DIR}meta.json`, 'utf8'));

const terminals = mergeCandidates([...rankCandidates(), ...gtfsCandidates()]);
if (problems.length > 0) {
  console.error([...new Set(problems)].join('\n'));
  process.exit(1);
}

const usedNames = new Set();
const features = terminals
  .map((terminal) => {
    const { hub } = nearestHub(terminal.point);
    let { nameEn, nameAm } = nameOf(terminal.origin, terminal.destinations);
    for (let n = 2; usedNames.has(nameEn.toLowerCase()); n++) {
      ({ nameEn, nameAm } = nameOf(terminal.origin, terminal.destinations));
      nameEn += ` (${n})`;
      nameAm += ` (${n})`;
    }
    usedNames.add(nameEn.toLowerCase());
    return {
      type: 'Feature',
      geometry: {
        type: 'Point',
        coordinates: [round6(terminal.point.lng), round6(terminal.point.lat)],
      },
      properties: {
        nameEn,
        nameAm,
        hub: hub.nameEn,
        locationDescriptionEn: describe(terminal),
        locationDescriptionAm: null,
        status: 'Draft',
        lastVerifiedDate: retrieved,
        verificationSource: 'OpenDataImport',
        servedDestinations: terminal.destinations.map((d) => ({ destination: d })),
      },
    };
  })
  .sort(
    (a, b) =>
      a.properties.hub.localeCompare(b.properties.hub) ||
      a.properties.nameEn.localeCompare(b.properties.nameEn),
  );

const usedDestinations = [
  ...new Set(features.flatMap((f) => f.properties.servedDestinations.map((s) => s.destination))),
]
  .sort()
  .map((nameEn) => ({ nameEn, nameAm: DESTINATIONS[nameEn].am }));
const places = buildPlaces();

/** Writes JSON formatted like the rest of the repository, so `npm run format:check` passes. */
async function writeJson(file, value) {
  const filepath = OUT_DIR + file;
  const options = { ...(await resolveConfig(filepath)), filepath };
  writeFileSync(filepath, await format(JSON.stringify(value), options));
}
mkdirSync(OUT_DIR, { recursive: true });
await writeJson(
  'hubs.json',
  HUBS.map(({ nameEn, nameAm }) => ({ nameEn, nameAm })),
);
await writeJson('destinations.json', usedDestinations);
await writeJson('terminals.geojson', { type: 'FeatureCollection', features });
await writeJson('places.geojson', { type: 'FeatureCollection', features: places });

const perHub = Object.entries(Object.groupBy(features, (f) => f.properties.hub))
  .map(([hub, list]) => `${hub} ${list.length}`)
  .join(', ');
console.log(
  `Open data of ${retrieved}: ${features.length} Draft terminals (${perHub}), ` +
    `${usedDestinations.length} destinations, ${places.length} places -> database/data/open-data/`,
);
