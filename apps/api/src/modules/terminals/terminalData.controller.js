/**
 * TerminalDataController (SRS Figure 3.7, UC11): rules for creating and editing terminal records.
 *
 * Owner: T-1.2 (Dinu Zeynu). Tests: test/integration/admin-terminals.test.js (T-1.7).
 *
 * TODO(T-1.2):
 *  - validate input with validateTerminalInput() from @terminallink/shared; on failure throw
 *    validationFailed(errors) so the editor can name every invalid field (US-01 AC2).
 *  - verificationSource OpenDataImport => status Draft (FR27, BR-15, US-01 AC3).
 *  - terminals are never deleted; "close" = status Closed + closedDate (NFR-1.8, BR-10).
 *  - call terminals.repository; return the saved record.
 *  - Sprint 2+: write an audit entry (UC13) - leave a TODO(US-15) where it will go.
 */
import { notImplemented } from '../../lib/httpErrors.js';

export async function listTerminals() {
  throw notImplemented('T-1.2 list terminals');
}

export async function getTerminal(terminalId) {
  void terminalId;
  throw notImplemented('T-1.2 get terminal');
}

export async function createTerminal(input) {
  void input;
  throw notImplemented('T-1.2 create terminal');
}

export async function updateTerminal(terminalId, input) {
  void terminalId;
  void input;
  throw notImplemented('T-1.2 update terminal');
}
