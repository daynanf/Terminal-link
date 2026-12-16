/**
 * Protects every /api/v1/admin route (FR21, NFR-10.5: permissions are checked by the server on
 * every request, not only by hiding buttons).
 *
 * Owner: T-1.4 (Gebremariam Godad).
 * TODO(T-1.4): when the session is in place, call next() if req.session.adminId is set, otherwise
 * next(unauthorized()). Until then every admin route is refused, so nothing is ever exposed by accident.
 */
import { notImplemented } from '../lib/httpErrors.js';

export function requireAdmin(_req, _res, next) {
  next(notImplemented('T-1.4 admin sign-in'));
}
