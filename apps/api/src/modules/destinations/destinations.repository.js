/**
 * Entity access for Destination (SRS Figure 3.5): names in Amharic and English.
 * Owner: T-1.1 (Hubeib Endris).
 * TODO(T-1.1): findAll(), create({ nameEn, nameAm }) with parameterised queries.
 */
import { notImplemented } from '../../lib/httpErrors.js';

export async function findAll() {
  throw notImplemented('T-1.1 destinations.repository.findAll');
}

export async function create(destination) {
  void destination;
  throw notImplemented('T-1.1 destinations.repository.create');
}
