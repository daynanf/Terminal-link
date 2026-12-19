/**
 * PRIVACY GUARD (NFR-10.2, risk R1, US-02 AC3): public endpoints must not accept a passenger position.
 * Requests carrying location-like query parameters are refused with 400, so no client code can
 * "accidentally" send coordinates and have them reach the server or its logs.
 * Owner: T-2.4 (Dinu Zeynu).
 */
import { badRequest } from '../lib/httpErrors.js';

export const LOCATION_PARAMETERS = new Set([
  'lat',
  'lng',
  'lon',
  'long',
  'latitude',
  'longitude',
  'position',
  'coords',
  'coordinates',
  'location',
  'near',
  'geo',
]);

export function rejectLocationParams(req, _res, next) {
  const offending = Object.keys(req.query ?? {}).some((key) =>
    LOCATION_PARAMETERS.has(key.toLowerCase()),
  );
  if (offending) return next(badRequest('Location parameters are not accepted (privacy).'));
  return next();
}
