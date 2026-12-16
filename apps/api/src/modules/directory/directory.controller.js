/**
 * Control logic for the public directory (T-2.4, Dinu Zeynu).
 *
 * TODO(T-2.4):
 *  1. Read Active + Closed terminals (with their destination ids), destinations, places and hubs
 *     through the repositories (terminals.repository.js, destinations.repository.js, ...).
 *  2. Derive `freshness` for each terminal: MayBeOutdated when lastVerifiedDate is older than
 *     config.settings.freshnessDays (Sprint 1 computes it here; the daily job of UC14 comes later).
 *  3. Return { generatedAt, settings: config.settings, hubs, terminals, destinations, places }.
 *  4. Keep an in-memory copy for DIRECTORY_CACHE_SECONDS so 100 users do not hit the database 100 times.
 */
import { notImplemented } from '../../lib/httpErrors.js';

export async function getDirectory() {
  throw notImplemented('T-2.4 public directory');
}
