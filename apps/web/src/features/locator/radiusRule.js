/**
 * The nearby rule of FR2/FR3 and SRS §3.4.4.2 "FindNearbyTerminals". Pure function.
 *
 *   result = Active terminals with distance <= nearby radius (2 km)
 *   if empty: result = Active terminals with distance <= widened radius (5 km)
 *   if still empty: result = the 3 nearest, outsidePilotArea = true
 *   sorted by distance ascending
 *
 * The radii come from the directory's settings so they can change without code (NFR-8.1).
 */
import {
  FALLBACK_NEAREST_COUNT,
  NEARBY_RADIUS_M,
  TerminalStatus,
  WIDENED_RADIUS_M,
  withDistances,
} from '@terminallink/shared';

/**
 * @param {Array<{ id: number, status: string, lat: number, lng: number }>} terminals
 * @param {{ lat: number, lng: number }} position   passenger position - stays on the device
 * @param {{ nearbyRadiusM?: number, widenedRadiusM?: number }} [settings]
 * @returns {{ terminals: Array<object & { distanceM: number }>, radiusM: number | null, outsidePilotArea: boolean }}
 */
export function applyRadiusRule(terminals, position, settings = {}) {
  const radii = [
    settings.nearbyRadiusM ?? NEARBY_RADIUS_M,
    settings.widenedRadiusM ?? WIDENED_RADIUS_M,
  ];
  const active = withDistances(
    terminals.filter((terminal) => terminal.status === TerminalStatus.Active),
    position,
  );

  for (const radiusM of radii) {
    const within = active.filter((terminal) => terminal.distanceM <= radiusM);
    if (within.length > 0) return { terminals: within, radiusM, outsidePilotArea: false };
  }
  return {
    terminals: active.slice(0, FALLBACK_NEAREST_COUNT),
    radiusM: null,
    outsidePilotArea: true,
  };
}
