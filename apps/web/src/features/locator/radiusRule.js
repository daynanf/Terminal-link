/**
 * The nearby rule of FR2/FR3 and SRS §3.4.4.2 "FindNearbyTerminals". Pure function: easy to unit test.
 * Owner: T-2.3 (Fikiretsion Tasew). Tests: radiusRule.test.js (T-2.5, Dagmawi Tesfu).
 *
 *   result = Active terminals with distance <= 2 km
 *   if empty: result = Active terminals with distance <= 5 km
 *   if still empty: result = the 3 nearest, outsidePilotArea = true
 *   sort result by distance ascending
 *
 * @param {Array<{ id: number, status: string, lat: number, lng: number }>} terminals
 * @param {{ lat: number, lng: number }} position   passenger position - stays on the device
 * @param {{ nearbyRadiusM: number, widenedRadiusM: number }} settings  from the directory response
 * @returns {{ terminals: Array<object & { distanceM: number }>, radiusM: number | null, outsidePilotArea: boolean }}
 */
export function applyRadiusRule(terminals, position, settings) {
  // TODO(T-2.3): implement with haversineMeters() from @terminallink/shared. Ignore non-Active terminals.
  void terminals;
  void position;
  void settings;
  throw new Error('Not implemented: applyRadiusRule (T-2.3)');
}
