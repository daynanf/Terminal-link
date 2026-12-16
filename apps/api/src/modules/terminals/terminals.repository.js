/**
 * Entity access for Terminal and ServedDestination (SRS Table 3.20, Figure 3.5).
 * The ONLY file that writes SQL for these tables.
 *
 * Owner: T-1.1 (Hubeib Endris). Used by T-1.2 (admin API), T-2.4 (directory) and T-3.2 (detail).
 *
 * Map snake_case columns to camelCase objects here (e.g. last_verified_date -> lastVerifiedDate)
 * so no other layer knows column names. Use parameterised queries only.
 *
 * TODO(T-1.1): implement the functions below.
 */
import { notImplemented } from '../../lib/httpErrors.js';

/** All terminals for the admin list, including Draft. */
export async function findAllForAdmin() {
  throw notImplemented('T-1.1 terminals.repository.findAllForAdmin');
}

/** Active and Closed terminals with their destination ids, public fields only (T-2.4). */
export async function findPublicSummaries() {
  throw notImplemented('T-1.1 terminals.repository.findPublicSummaries');
}

/** One terminal with hub, served destinations (boarding notes) and latest photo, or null (T-3.2). */
export async function findDetailById(terminalId) {
  void terminalId;
  throw notImplemented('T-1.1 terminals.repository.findDetailById');
}

/** Insert terminal + served destinations in ONE transaction (withTransaction). Returns the new id. */
export async function create(terminal) {
  void terminal;
  throw notImplemented('T-1.1 terminals.repository.create');
}

/** Update terminal + replace served destinations in ONE transaction. */
export async function update(terminalId, terminal) {
  void terminalId;
  void terminal;
  throw notImplemented('T-1.1 terminals.repository.update');
}
