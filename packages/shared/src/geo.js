/**
 * Geographic helpers shared by the browser and the server.
 *
 * PRIVACY (NFR-10.2, risk R1): the passenger's position is used ONLY in the browser.
 * The server may use these helpers for terminal and place coordinates, never for a passenger position.
 */
import { ADDIS_ABABA_BBOX } from './constants.js';

/**
 * Straight-line (great-circle) distance in metres between two points, Haversine formula.
 * Owner: T-2.3 (Fikiretsion Tasew). Tests: packages/shared/test/geo.test.js (T-2.5).
 *
 * @param {{lat: number, lng: number}} from
 * @param {{lat: number, lng: number}} to
 * @returns {number} distance in metres
 */
export function haversineMeters(from, to) {
  // TODO(T-2.3): implement. Earth radius 6 371 000 m.
  void from;
  void to;
  throw new Error('Not implemented: haversineMeters (T-2.3)');
}

/**
 * True when the point lies inside the Addis Ababa bounding box (SRS Table 3.20), bounds inclusive.
 * Owner: T-1.2 (Dinu Zeynu). Used by the terminal schema and the API.
 *
 * @param {{lat: number, lng: number}} point
 * @returns {boolean}
 */
export function isInsideAddisAbaba(point) {
  // TODO(T-1.2): implement using ADDIS_ABABA_BBOX.
  void point;
  void ADDIS_ABABA_BBOX;
  throw new Error('Not implemented: isInsideAddisAbaba (T-1.2)');
}
