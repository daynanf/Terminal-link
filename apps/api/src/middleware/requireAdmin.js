/**
 * Protects every /api/v1/admin route (FR21, NFR-10.5: permissions are checked by the server on every
 * request, not only by hiding buttons). Owner: T-1.4 (Gebremariam Godad).
 */
import { unauthorized } from '../lib/httpErrors.js';

export function requireAdmin(req, _res, next) {
  const adminId = req.session?.adminId;
  if (!adminId) return next(unauthorized());
  req.adminId = adminId;
  return next();
}
