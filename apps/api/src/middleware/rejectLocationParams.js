/**
 * PRIVACY GUARD (NFR-10.2, risk R1, US-02 AC3): public endpoints must not accept a passenger position.
 * Requests that carry location-like query parameters are refused with 400, so no client code can
 * "accidentally" send coordinates and have them end up in server logs.
 *
 * Owner: T-2.4 (Dinu Zeynu). Tested in test/integration/directory.test.js (T-2.5).
 *
 * TODO(T-2.4): refuse the request with badRequest(...) when req.query has any of
 * lat, lng, lon, latitude, longitude, position, coords, location, near (case-insensitive).
 */
export function rejectLocationParams(_req, _res, next) {
  next();
}
