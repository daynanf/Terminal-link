/**
 * Entity access for HubArea: the 5 pilot hubs (Bole, Megenagna, Mexico, Arat Kilo, Piassa).
 * Hubs are DATA, not code: a new hub is added by data entry only (NFR-8.2).
 * Owner: T-1.1 (Hubeib Endris).
 * TODO(T-1.1): findAll() returning { id, nameEn, nameAm }.
 */
import { notImplemented } from '../../lib/httpErrors.js';

export async function findAll() {
  throw notImplemented('T-1.1 hubs.repository.findAll');
}
