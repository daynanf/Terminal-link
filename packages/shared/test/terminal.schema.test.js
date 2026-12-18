import { describe, expect, it } from 'vitest';
import {
  ADDIS_ABABA_BBOX,
  BOARDING_NOTE_MAX_LENGTH,
  NAME_MAX_LENGTH,
  TerminalStatus,
  VerificationSource,
  validateTerminalInput,
} from '../src/index.js';

// Owner: T-1.7 (Dagmawi Tesfu). US-01 AC2–3, FR26–FR27, SRS Table 3.20.
// Synthetic development fixture only. The Amharic name uses Ethiopic script.
function validTerminal(overrides = {}) {
  return {
    nameEn: 'DEV Test Terminal',
    nameAm: 'ዴቭ የሙከራ ተርሚናል',
    hubId: 1,
    lat: 9.02,
    lng: 38.76,
    status: TerminalStatus.Active,
    closedDate: null,
    lastVerifiedDate: '2020-01-01',
    verificationSource: VerificationSource.FieldVisit,
    servedDestinations: [{ destinationId: 1, boardingNoteEn: 'DEV test boarding note' }],
    ...overrides,
  };
}

function expectInvalid(input, fields) {
  const result = validateTerminalInput(input);
  expect(result.success).toBe(false);
  expect(result.errors).toEqual(
    expect.arrayContaining(
      fields.map((field) =>
        expect.objectContaining({ field, messageKey: expect.stringMatching(/^validation\./) }),
      ),
    ),
  );
  return result.errors;
}

describe('validateTerminalInput', () => {
  it('accepts a complete Active terminal with both names, coordinates, one destination and a verification date', () => {
    const input = validTerminal();
    const result = validateTerminalInput(input);
    expect(result.success).toBe(true);
    expect(result.data).toMatchObject(input);
  });

  it('names every missing mandatory field (nameEn, nameAm, hubId, coordinates, destinations, date, source)', () => {
    expectInvalid({ status: TerminalStatus.Active }, [
      'nameEn',
      'nameAm',
      'hubId',
      'lat',
      'lng',
      'servedDestinations',
      'lastVerifiedDate',
      'verificationSource',
    ]);
  });

  it('rejects coordinates outside the Addis Ababa bounding box', () => {
    expectInvalid(validTerminal({ lat: ADDIS_ABABA_BBOX.maxLat + 0.000001 }), ['lat']);
    expectInvalid(validTerminal({ lng: ADDIS_ABABA_BBOX.minLng - 0.000001 }), ['lng']);
  });

  it('rejects a verification date in the future', () => {
    const future = new Date();
    future.setUTCDate(future.getUTCDate() + 2);
    expectInvalid(validTerminal({ lastVerifiedDate: future.toISOString().slice(0, 10) }), [
      'lastVerifiedDate',
    ]);
  });

  it('rejects names longer than 80 characters and boarding notes longer than 120', () => {
    expectInvalid(validTerminal({ nameEn: 'A'.repeat(NAME_MAX_LENGTH + 1) }), ['nameEn']);
    expectInvalid(validTerminal({ nameAm: 'ሀ'.repeat(NAME_MAX_LENGTH + 1) }), ['nameAm']);

    const result = validateTerminalInput(
      validTerminal({
        servedDestinations: [
          { destinationId: 1, boardingNoteEn: 'A'.repeat(BOARDING_NOTE_MAX_LENGTH + 1) },
        ],
      }),
    );
    expect(result.success).toBe(false);
    // Nested paths may use bracket or dot notation; the error must identify the note.
    expect(result.errors).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          field: expect.stringMatching(/boardingNoteEn$/),
          messageKey: expect.stringMatching(/^validation\./),
        }),
      ]),
    );
  });

  it('requires closedDate when status is Closed', () => {
    expectInvalid(validTerminal({ status: TerminalStatus.Closed, closedDate: null }), [
      'closedDate',
    ]);
    const result = validateTerminalInput(
      validTerminal({ status: TerminalStatus.Closed, closedDate: '2020-01-02' }),
    );
    expect(result.success).toBe(true);
    expect(result.data.status).toBe(TerminalStatus.Closed);
  });

  it('forces status Draft when verificationSource is OpenDataImport (FR27)', () => {
    const result = validateTerminalInput(
      validTerminal({
        status: TerminalStatus.Active,
        verificationSource: VerificationSource.OpenDataImport,
      }),
    );
    expect(result.success).toBe(true);
    expect(result.data.status).toBe(TerminalStatus.Draft);
  });

  it('rejects an empty servedDestinations list (US-01)', () => {
    expectInvalid(validTerminal({ servedDestinations: [] }), ['servedDestinations']);
  });

  it('rejects a nameAm containing no Ethiopic characters (SRS Table 3.20)', () => {
    expectInvalid(validTerminal({ nameAm: 'DEV English only' }), ['nameAm']);
  });

  it('rejects unknown status and verification source values', () => {
    expectInvalid(validTerminal({ status: 'Unknown', verificationSource: 'Unknown' }), [
      'status',
      'verificationSource',
    ]);
  });
});
