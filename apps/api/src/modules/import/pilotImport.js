/**
 * Imports the pilot data set (field-verified terminals, destinations, hubs, places) into PostgreSQL.
 * Owners: T-1.5 (Biniam Wale); places T-5.1 (Hubeib Endris). CLI: database/import/import-pilot-data.js.
 *
 * - Every record is validated with the SAME shared rules as the admin editor; if ANY record is invalid,
 *   nothing is written and every problem is reported with its file and position.
 * - Open-data points (verificationSource OpenDataImport) are stored as Draft whatever status the file
 *   gives (FR27, BR-15); the editor, by contrast, refuses to publish them without a field visit.
 * - Rows are matched by English name, so the import can be run again safely.
 * - Everything is written in one transaction (all or nothing).
 */
import {
  TerminalStatus,
  VerificationSource,
  validateDestinationInput,
  validatePlaceInput,
  validateTerminalInput,
} from '@terminallink/shared';
import { withTransaction } from '../../db/pool.js';
import * as hubs from '../hubs/hubs.repository.js';
import * as destinations from '../destinations/destinations.repository.js';
import * as places from '../places/places.repository.js';
import * as terminals from '../terminals/terminals.repository.js';

/**
 * @typedef {{ file: string, item: number, field: string, messageKey: string }} ImportError
 * @typedef {{ hubs?: object[], destinations?: object[], terminals?: { features?: object[] }, places?: { features?: object[] } }} PilotData
 */

const key = (name) =>
  String(name ?? '')
    .trim()
    .toLowerCase();

/** GeoJSON Point -> { lat, lng } (GeoJSON order is [longitude, latitude]). */
function pointOf(feature) {
  const [lng, lat] = feature?.geometry?.type === 'Point' ? feature.geometry.coordinates : [];
  return { lat, lng };
}

/**
 * Validates everything without touching the database.
 * @param {PilotData} data
 * @returns {{ errors: ImportError[], plan: object }}
 */
export function planImport(data) {
  const errors = [];
  const report = (file, item, list) =>
    list.forEach((error) => errors.push({ file, item, ...error }));

  const hubList = (data.hubs ?? []).map((hub, index) => {
    const result = validateDestinationInput(hub); // same shape: bilingual names
    if (!result.success) report('hubs.json', index + 1, result.errors);
    return result.data;
  });
  const destinationList = (data.destinations ?? []).map((destination, index) => {
    const result = validateDestinationInput(destination);
    if (!result.success) report('destinations.json', index + 1, result.errors);
    return result.data;
  });
  const placeList = (data.places?.features ?? []).map((feature, index) => {
    const result = validatePlaceInput({ ...feature.properties, ...pointOf(feature) });
    if (!result.success) report('places.geojson', index + 1, result.errors);
    return result.data;
  });

  // Names stand in for ids during validation; real ids are assigned while writing.
  const hubIndex = new Map(hubList.filter(Boolean).map((hub, i) => [key(hub.nameEn), i + 1]));
  const destinationIndex = new Map(
    destinationList.filter(Boolean).map((destination, i) => [key(destination.nameEn), i + 1]),
  );

  const terminalList = (data.terminals?.features ?? []).map((feature, index) => {
    const properties = feature.properties ?? {};
    const local = [];
    const hubId = hubIndex.get(key(properties.hub));
    if (!hubId) local.push({ field: 'hub', messageKey: 'validation.notFound' });
    const served = (properties.servedDestinations ?? []).map((entry, i) => {
      const destinationId = destinationIndex.get(key(entry.destination));
      if (!destinationId) {
        local.push({
          field: `servedDestinations.${i}.destination`,
          messageKey: 'validation.notFound',
        });
      }
      return { ...entry, destinationId: destinationId ?? 1 };
    });
    const openData = properties.verificationSource === VerificationSource.OpenDataImport;
    const result = validateTerminalInput({
      ...properties,
      ...(openData ? { status: TerminalStatus.Draft, closedDate: null } : {}),
      ...pointOf(feature),
      hubId: hubId ?? 1,
      servedDestinations: served,
    });
    if (!result.success) local.push(...result.errors);
    report('terminals.geojson', index + 1, local);
    return result.success
      ? {
          terminal: result.data,
          hub: key(properties.hub),
          destinations: served.map((s) => key(s.destination)),
        }
      : null;
  });

  return {
    errors,
    plan: {
      hubs: hubList,
      destinations: destinationList,
      places: placeList,
      terminals: terminalList,
    },
  };
}

/**
 * @param {PilotData} data
 * @param {{ dryRun?: boolean }} [options]
 * @returns {Promise<{ errors: ImportError[], counts?: Record<string, number> }>}
 */
export async function importPilotData(data, { dryRun = false } = {}) {
  const { errors, plan } = planImport(data);
  const counts = {
    hubs: plan.hubs.length,
    destinations: plan.destinations.length,
    places: plan.places.length,
    terminals: plan.terminals.length,
  };
  if (errors.length > 0) return { errors };
  if (dryRun) return { errors: [], counts };

  await withTransaction(async (client) => {
    const hubIds = new Map();
    for (const hub of plan.hubs)
      hubIds.set(key(hub.nameEn), (await hubs.upsertByName(hub, client)).id);

    const destinationIds = new Map();
    for (const destination of plan.destinations) {
      const saved = await destinations.upsertByName(destination, client);
      destinationIds.set(key(destination.nameEn), saved.id);
    }

    for (const place of plan.places) await places.upsertByName(place, client);

    for (const entry of plan.terminals) {
      const terminal = {
        ...entry.terminal,
        hubId: hubIds.get(entry.hub),
        servedDestinations: entry.terminal.servedDestinations.map((served, i) => ({
          ...served,
          destinationId: destinationIds.get(entry.destinations[i]),
        })),
      };
      await terminals.upsertByName(terminal, client);
    }
  });
  return { errors: [], counts };
}
