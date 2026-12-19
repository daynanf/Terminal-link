/**
 * TerminalDataController (SRS Figure 3.7, UC11): rules for creating and editing terminal records.
 * Owner: T-1.2 (Dinu Zeynu).
 *
 * - Validation uses validateTerminalInput() from @terminallink/shared, the same rules as the editor.
 * - Open-data imports are stored as Draft (FR27, BR-15), enforced by the schema and the database.
 * - Terminals are never deleted; closing = status Closed + closedDate (NFR-1.8).
 */
import { validateTerminalInput } from '@terminallink/shared';
import { notFound, validationFailed } from '../../lib/httpErrors.js';
import { UNIQUE_VIOLATION } from '../../lib/ids.js';
import * as hubs from '../hubs/hubs.repository.js';
import * as destinations from '../destinations/destinations.repository.js';
import * as terminals from './terminals.repository.js';
import { clearDirectoryCache } from '../directory/directory.controller.js';

export const listTerminals = () => terminals.findAllForAdmin();

export async function getTerminal(terminalId) {
  const terminal = await terminals.findById(terminalId);
  if (!terminal) throw notFound('Terminal');
  return terminal;
}

/** Validates the input and checks the referenced hub and destinations exist. */
async function validate(input) {
  const result = validateTerminalInput(input);
  if (!result.success) throw validationFailed(result.errors);
  const terminal = result.data;

  const errors = [];
  if (!(await hubs.exists(terminal.hubId))) {
    errors.push({ field: 'hubId', messageKey: 'validation.notFound' });
  }
  const ids = terminal.servedDestinations.map((sd) => sd.destinationId);
  const existing = new Set(await destinations.findExistingIds(ids));
  ids.forEach((id, index) => {
    if (!existing.has(id)) {
      errors.push({
        field: `servedDestinations.${index}.destinationId`,
        messageKey: 'validation.notFound',
      });
    }
  });
  if (errors.length > 0) throw validationFailed(errors);
  return terminal;
}

/** Turns the unique-name constraint into a field error the editor can show. */
async function saving(work) {
  try {
    return await work();
  } catch (error) {
    if (error.code === UNIQUE_VIOLATION) {
      throw validationFailed([{ field: 'nameEn', messageKey: 'validation.alreadyExists' }]);
    }
    throw error;
  }
}

export async function createTerminal(input) {
  const terminal = await validate(input);
  const id = await saving(() => terminals.create(terminal));
  clearDirectoryCache();
  // TODO(US-15): record an audit entry (UC13) once the audit log exists.
  return terminals.findById(id);
}

export async function updateTerminal(terminalId, input) {
  const terminal = await validate(input);
  const updated = await saving(() => terminals.update(terminalId, terminal));
  if (!updated) throw notFound('Terminal');
  clearDirectoryCache();
  // TODO(US-15): record an audit entry with before/after values (UC13).
  return terminals.findById(terminalId);
}
