/**
 * Control logic for the public directory (T-2.4, Dinu Zeynu).
 *
 * Builds everything the passenger site needs to find terminals ON THE DEVICE and keeps it in memory
 * for DIRECTORY_CACHE_SECONDS, so many passengers do not hit the database each time. Admin changes
 * clear the cache, so an approved change shows on the next map load (NFR-5.5).
 */
import { gzipSync } from 'node:zlib';
import {
  DIRECTORY_CACHE_SECONDS,
  DIRECTORY_MAX_BYTES,
  deriveFreshness,
  todayInAddisAbaba,
} from '@terminallink/shared';
import { config } from '../../config/env.js';
import { logger } from '../../lib/logger.js';
import * as terminals from '../terminals/terminals.repository.js';
import * as destinations from '../destinations/destinations.repository.js';
import * as places from '../places/places.repository.js';
import * as hubs from '../hubs/hubs.repository.js';

let cache = null;

/** Forget the cached directory (call after any change to public data). */
export function clearDirectoryCache() {
  cache = null;
}

async function buildDirectory() {
  const [hubList, terminalList, destinationList, placeList] = await Promise.all([
    hubs.findAll(),
    terminals.findPublicSummaries(),
    destinations.findAll(),
    places.findAll(),
  ]);
  const today = todayInAddisAbaba();
  return {
    generatedAt: new Date().toISOString(),
    settings: config.settings,
    hubs: hubList,
    terminals: terminalList.map((terminal) => ({
      ...terminal,
      freshness: deriveFreshness(terminal, today, config.settings.freshnessDays),
    })),
    destinations: destinationList,
    places: placeList,
  };
}

/** @returns {Promise<{ directory: object, bytes: number }>} bytes = gzip-compressed size */
export async function getDirectory({ now = Date.now() } = {}) {
  if (cache && cache.expiresAt > now) return cache.value;

  const directory = await buildDirectory();
  // The budget is what travels over mobile data: the gzip-compressed size (compression middleware).
  const bytes = gzipSync(JSON.stringify(directory)).length;
  if (bytes > DIRECTORY_MAX_BYTES) {
    logger.warn(
      { bytes },
      'Compressed directory is larger than the 100 KB budget (T-2.4, NFR-5.1)',
    );
  }
  cache = { value: { directory, bytes }, expiresAt: now + DIRECTORY_CACHE_SECONDS * 1000 };
  return cache.value;
}
