/**
 * Validation rules for a terminal record, used by BOTH the admin editor (T-1.3) and the admin API (T-1.2),
 * so a record the form accepts is always accepted by the server and vice versa.
 *
 * Owner: T-1.2 (Dinu Zeynu). Tests: packages/shared/test/terminal.schema.test.js (T-1.7).
 *
 * Rules to encode (SRS Table 3.20, FR26, FR27, US-01):
 *  - nameEn and nameAm: required, at most NAME_MAX_LENGTH (80); nameAm in Ethiopic script.
 *  - hubId: required integer.
 *  - lat/lng: numbers inside ADDIS_ABABA_BBOX (isInsideAddisAbaba), rounded to 6 decimals.
 *  - locationDescriptionEn / locationDescriptionAm: optional, at most 300 characters.
 *  - status: one of TerminalStatus; closedDate required when status is Closed.
 *  - lastVerifiedDate: required ISO date, not in the future.
 *  - verificationSource: one of VerificationSource; OpenDataImport forces status Draft (FR27, BR-15).
 *  - servedDestinations: at least one { destinationId, boardingNoteEn?, boardingNoteAm? }, notes <= 120 chars.
 *
 * Error messages are i18n KEYS (e.g. 'validation.required'), not English sentences: the UI translates them
 * so "every invalid field is named in the current language" (US-01, NFR-6.3).
 */
import { z } from 'zod';

// TODO(T-1.2): replace this placeholder with the full schema described above.
export const terminalInputSchema = z.object({});

/**
 * @param {unknown} input
 * @returns {{ success: true, data: object } | { success: false, errors: Array<{ field: string, messageKey: string }> }}
 */
export function validateTerminalInput(input) {
  // TODO(T-1.2): run terminalInputSchema.safeParse and map zod issues to { field, messageKey }.
  void input;
  throw new Error('Not implemented: validateTerminalInput (T-1.2)');
}
