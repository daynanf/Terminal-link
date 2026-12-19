/**
 * LocatorController (SRS Figure 3.6, control class). Coordinates the position request, the
 * directory download and the radius rule - ALL on the device. The only request that leaves the
 * phone is GET /api/v1/directory, which carries no position (NFR-10.2, risk R1).
 */
import { loadDirectory } from '../../services/directoryApi.js';
import { getCurrentPosition, LocationFailure } from './geolocation.js';
import { applyRadiusRule } from './radiusRule.js';

export { applyRadiusRule };

/**
 * @typedef {{ state: 'located', directory: object, position: object, result: ReturnType<typeof applyRadiusRule> }} Located
 * @typedef {{ state: 'fallback', directory: object, reason: string }} Fallback
 */

async function settlePosition(positionPromise) {
  try {
    return { position: await positionPromise };
  } catch (error) {
    return { reason: error?.reason ?? LocationFailure.Unavailable };
  }
}

function toOutcome(directory, { position, reason }) {
  if (!position) return { state: 'fallback', directory, reason };
  return {
    state: 'located',
    directory,
    position,
    result: applyRadiusRule(directory.terminals, position, directory.settings),
  };
}

/**
 * First visit: downloads the directory and asks for the position at the same time.
 * Rejects only if the directory cannot be loaded; a missing position gives the fallback state
 * (FR4: the map still opens and search works).
 * @returns {Promise<Located | Fallback>}
 */
export async function locateNearby({
  fetchDirectoryFn = loadDirectory,
  getPositionFn = getCurrentPosition,
} = {}) {
  const positionOutcome = settlePosition(getPositionFn());
  const directory = await fetchDirectoryFn();
  return toOutcome(directory, await positionOutcome);
}

/**
 * "Try my location again": asks for the position only; the directory is already on the device.
 * @returns {Promise<Located | Fallback>}
 */
export async function relocate(directory, { getPositionFn = getCurrentPosition } = {}) {
  return toOutcome(directory, await settlePosition(getPositionFn()));
}
