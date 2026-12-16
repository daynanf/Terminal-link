/**
 * LocatorController (SRS Figure 3.6, control class): locateNearby(), applyRadiusRule(), getDetails(id).
 * Coordinates geolocation.js, the directory download and radiusRule.js. ALL on the device.
 * Owner: T-2.3 (Fikiretsion Tasew).
 *
 * TODO(T-2.3): locateNearby(directory) -> { state: 'located', position, result } | { state: 'fallback', reason }
 *   - start the directory download and the position request in parallel;
 *   - on 'denied' | 'unavailable' | 'timeout' return the fallback state (FR4, the map shows the banner);
 *   - otherwise applyRadiusRule(directory.terminals, position, directory.settings).
 */
export { applyRadiusRule } from './radiusRule.js';

export async function locateNearby() {
  throw new Error('Not implemented: locateNearby (T-2.3)');
}
