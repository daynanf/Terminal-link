/**
 * Validation for a terminal record, shared by the admin editor (T-1.3), the admin API (T-1.2) and the
 * pilot import (T-1.5), so a record the form accepts is always accepted by the server.
 *
 * Rules: SRS Table 3.20, FR26, FR27, US-01.
 */
import { z } from 'zod';
import { BOARDING_NOTE_MAX_LENGTH, LOCATION_DESCRIPTION_MAX_LENGTH } from '../constants.js';
import { TerminalStatus, VerificationSource } from '../enums.js';
import {
  latitude,
  longitude,
  nameAm,
  nameEn,
  optionalText,
  pastOrTodayDate,
  positiveId,
  todayInAddisAbaba,
} from './fields.js';
import { validateWith } from './issues.js';

const enumOf = (values) =>
  z.enum(Object.values(values), {
    error: (issue) => (issue.input === undefined ? 'validation.required' : 'validation.invalid'),
  });

const servedDestinationSchema = z.object({
  destinationId: positiveId,
  boardingNoteEn: optionalText(BOARDING_NOTE_MAX_LENGTH),
  boardingNoteAm: optionalText(BOARDING_NOTE_MAX_LENGTH),
});

/**
 * Builds the schema. `getToday` is injectable so tests can fix "today".
 * @param {{ getToday?: () => string }} [options]
 */
export function createTerminalInputSchema({ getToday = todayInAddisAbaba } = {}) {
  return z
    .object({
      nameEn,
      nameAm,
      hubId: positiveId,
      lat: latitude,
      lng: longitude,
      locationDescriptionEn: optionalText(LOCATION_DESCRIPTION_MAX_LENGTH),
      locationDescriptionAm: optionalText(LOCATION_DESCRIPTION_MAX_LENGTH),
      status: enumOf(TerminalStatus),
      closedDate: pastOrTodayDate(getToday).nullish(),
      lastVerifiedDate: pastOrTodayDate(getToday),
      verificationSource: enumOf(VerificationSource),
      verificationReference: optionalText(40),
      servedDestinations: z
        .array(servedDestinationSchema, { error: 'validation.destinationsRequired' })
        .min(1, 'validation.destinationsRequired'),
    })
    .superRefine((terminal, ctx) => {
      if (terminal.status === TerminalStatus.Closed && !terminal.closedDate) {
        ctx.addIssue({ code: 'custom', path: ['closedDate'], message: 'validation.required' });
      }
      // FR27 / BR-15: open data stays Draft until a field visit. Say so instead of quietly saving a
      // Draft: publishing means recording the visit (source Field visit or Approved report).
      if (
        terminal.verificationSource === VerificationSource.OpenDataImport &&
        terminal.status !== TerminalStatus.Draft
      ) {
        ctx.addIssue({ code: 'custom', path: ['status'], message: 'validation.openDataIsDraft' });
      }
      const ids = terminal.servedDestinations.map((entry) => entry.destinationId);
      ids.forEach((id, index) => {
        if (ids.indexOf(id) !== index) {
          ctx.addIssue({
            code: 'custom',
            path: ['servedDestinations', index, 'destinationId'],
            message: 'validation.duplicate',
          });
        }
      });
    })
    .transform((terminal) => ({
      ...terminal,
      // closedDate only makes sense for a Closed terminal.
      closedDate: terminal.status === TerminalStatus.Closed ? terminal.closedDate : null,
      verificationReference:
        terminal.verificationSource === VerificationSource.ApprovedReport
          ? terminal.verificationReference
          : null,
    }));
}

export const terminalInputSchema = createTerminalInputSchema();

/**
 * @param {unknown} input
 * @param {{ getToday?: () => string }} [options]
 * @returns {{ success: true, data: object } | { success: false, errors: import('./issues.js').FieldError[] }}
 */
export function validateTerminalInput(input, options) {
  const schema = options ? createTerminalInputSchema(options) : terminalInputSchema;
  return validateWith(schema, input);
}
