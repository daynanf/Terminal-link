/**
 * Geographic helpers shared by the browser and the server.
 *
 * PRIVACY (NFR-10.2, risk R1): the passenger's position is used ONLY in the browser.
 * The server uses these helpers for terminal and place coordinates, never for a passenger position.
 */
import { ADDIS_ABABA_BBOX, COORDINATE_DECIMALS } from './constants.js';

/** Mean Earth radius in metres (IUGG), the usual value for the Haversine formula. */
export const EARTH_RADIUS_M = 6_371_000;

const toRadians = (degrees) => (degrees * Math.PI) / 180;

/**
 * Straight-line (great-circle) distance in metres between two points, Haversine formula
 * (SRS §3.4.4.2 FindNearbyTerminals). Accurate to well under 1% at city scale.
 *
 * @param {{lat: number, lng: number}} from
 * @param {{lat: number, lng: number}} to
 * @returns {number} distance in metres
 */
export function haversineMeters(from, to) {
  const dLat = toRadians(to.lat - from.lat);
  const dLng = toRadians(to.lng - from.lng);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(from.lat)) * Math.cos(toRadians(to.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.min(1, Math.sqrt(a)));
}

/**
 * Sorts items by their distance from `origin` and attaches `distanceM` (rounded to whole metres).
 * Returns new objects; the input is not modified.
 *
 * @template {{lat: number, lng: number}} T
 * @param {T[]} items
 * @param {{lat: number, lng: number}} origin
 * @returns {Array<T & { distanceM: number }>}
 */
export function withDistances(items, origin) {
  return items
    .map((item) => ({ ...item, distanceM: Math.round(haversineMeters(origin, item)) }))
    .sort((a, b) => a.distanceM - b.distanceM);
}

/**
 * True when the point lies inside the Addis Ababa bounding box (SRS Table 3.20), bounds inclusive.
 *
 * @param {{lat: number, lng: number}} point
 * @returns {boolean}
 */
export function isInsideAddisAbaba(point) {
  const { lat, lng } = point ?? {};
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return false;
  const { minLat, maxLat, minLng, maxLng } = ADDIS_ABABA_BBOX;
  return lat >= minLat && lat <= maxLat && lng >= minLng && lng <= maxLng;
}

/** Rounds a coordinate to the stored precision (6 decimal places, about 0.1 m). */
export function roundCoordinate(value) {
  const factor = 10 ** COORDINATE_DECIMALS;
  return Math.round(value * factor) / factor;
}
