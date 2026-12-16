/**
 * Entity access for Place, the gazetteer of neighbourhoods and landmarks used for search
 * without location (US-05, FR26, SRS Table 3.19).
 * Owner: T-5.1 (Hubeib Endris). Read by the directory (T-2.4). Places are entered through the
 * import script in Sprint 1 (database/import), so there is no admin route yet.
 * TODO(T-5.1): findAll() returning { id, nameEn, nameAm, type, lat, lng }.
 */
import { notImplemented } from '../../lib/httpErrors.js';

export async function findAll() {
  throw notImplemented('T-5.1 places.repository.findAll');
}
