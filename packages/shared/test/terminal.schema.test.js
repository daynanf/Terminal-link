import { describe, expect, it } from 'vitest';
import {
  TerminalStatus,
  VerificationSource,
  todayInAddisAbaba,
  validateDestinationInput,
  validatePlaceInput,
  validateTerminalInput,
} from '../src/index.js';

const TODAY = '2026-12-01';
const options = { getToday: () => TODAY };

/** A valid DEV record (synthetic test data, not a real terminal). */
function terminal(overrides = {}) {
  return {
    nameEn: 'DEV Terminal A',
    nameAm: 'ዴቭ ተርሚናል ሀ',
    hubId: 1,
    lat: 9.0301234567,
    lng: 38.7512345678,
    status: TerminalStatus.Active,
    lastVerifiedDate: '2026-11-20',
    verificationSource: VerificationSource.FieldVisit,
    servedDestinations: [{ destinationId: 4, boardingNoteEn: 'DEV north side' }],
    ...overrides,
  };
}

const fieldsOf = (result) => result.errors.map((error) => error.field);

describe('validateTerminalInput (US-01, T-1.7)', () => {
  it('accepts a complete Active terminal and normalises it', () => {
    const result = validateTerminalInput(terminal(), options);
    expect(result.success).toBe(true);
    expect(result.data).toMatchObject({
      lat: 9.030123,
      lng: 38.751235,
      status: 'Active',
      closedDate: null,
      locationDescriptionEn: null,
      servedDestinations: [
        { destinationId: 4, boardingNoteEn: 'DEV north side', boardingNoteAm: null },
      ],
    });
  });

  it('names every missing mandatory field with validation.required (US-01 AC2)', () => {
    const result = validateTerminalInput({}, options);
    expect(result.success).toBe(false);
    expect(fieldsOf(result)).toEqual(
      expect.arrayContaining([
        'nameEn',
        'nameAm',
        'hubId',
        'lat',
        'lng',
        'status',
        'lastVerifiedDate',
        'verificationSource',
        'servedDestinations',
      ]),
    );
    const nameError = result.errors.find((error) => error.field === 'nameEn');
    expect(nameError.messageKey).toBe('validation.required');
  });

  it('treats blank names as missing', () => {
    const result = validateTerminalInput(terminal({ nameEn: '   ' }), options);
    expect(result.errors).toContainEqual({ field: 'nameEn', messageKey: 'validation.required' });
  });

  it('rejects coordinates outside Addis Ababa (SRS Table 3.20)', () => {
    const result = validateTerminalInput(terminal({ lat: 8.5, lng: 39.2 }), options);
    expect(result.errors).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ field: 'lat', messageKey: 'validation.outsideAddisAbaba' }),
        expect.objectContaining({ field: 'lng', messageKey: 'validation.outsideAddisAbaba' }),
      ]),
    );
  });

  it('rejects coordinates sent as text', () => {
    const result = validateTerminalInput(terminal({ lat: '9.03' }), options);
    expect(result.errors).toContainEqual({ field: 'lat', messageKey: 'validation.number' });
  });

  it('rejects a verification date in the future, accepts today', () => {
    const future = validateTerminalInput(terminal({ lastVerifiedDate: '2026-12-02' }), options);
    expect(future.errors).toContainEqual({
      field: 'lastVerifiedDate',
      messageKey: 'validation.futureDate',
    });
    expect(validateTerminalInput(terminal({ lastVerifiedDate: TODAY }), options).success).toBe(
      true,
    );
  });

  it('rejects impossible dates', () => {
    const result = validateTerminalInput(terminal({ lastVerifiedDate: '2026-02-30' }), options);
    expect(result.errors).toContainEqual({
      field: 'lastVerifiedDate',
      messageKey: 'validation.invalidDate',
    });
  });

  it('limits names to 80 and boarding notes to 120 characters, reporting the maximum', () => {
    const result = validateTerminalInput(
      terminal({
        nameEn: 'x'.repeat(81),
        servedDestinations: [{ destinationId: 4, boardingNoteAm: 'ሀ'.repeat(121) }],
      }),
      options,
    );
    expect(result.errors).toEqual(
      expect.arrayContaining([
        { field: 'nameEn', messageKey: 'validation.tooLong', params: { max: 80 } },
        {
          field: 'servedDestinations.0.boardingNoteAm',
          messageKey: 'validation.tooLong',
          params: { max: 120 },
        },
      ]),
    );
  });

  it('requires Ethiopic script in the Amharic name', () => {
    const result = validateTerminalInput(terminal({ nameAm: 'DEV Latin only' }), options);
    expect(result.errors).toContainEqual({
      field: 'nameAm',
      messageKey: 'validation.ethiopicRequired',
    });
  });

  it('requires at least one served destination and refuses duplicates', () => {
    const empty = validateTerminalInput(terminal({ servedDestinations: [] }), options);
    expect(empty.errors).toContainEqual({
      field: 'servedDestinations',
      messageKey: 'validation.destinationsRequired',
    });
    const duplicate = validateTerminalInput(
      terminal({ servedDestinations: [{ destinationId: 4 }, { destinationId: 4 }] }),
      options,
    );
    expect(duplicate.errors).toContainEqual({
      field: 'servedDestinations.1.destinationId',
      messageKey: 'validation.duplicate',
    });
  });

  it('requires closedDate for a Closed terminal (NFR-1.8) and drops it otherwise', () => {
    const missing = validateTerminalInput(terminal({ status: 'Closed' }), options);
    expect(missing.errors).toContainEqual({
      field: 'closedDate',
      messageKey: 'validation.required',
    });

    const closed = validateTerminalInput(
      terminal({ status: 'Closed', closedDate: '2026-11-30' }),
      options,
    );
    expect(closed.data.closedDate).toBe('2026-11-30');

    const active = validateTerminalInput(terminal({ closedDate: '2026-11-30' }), options);
    expect(active.data.closedDate).toBeNull();
  });

  it('keeps open data Draft and says so when asked to publish it (FR27, BR-15)', () => {
    for (const status of [TerminalStatus.Active, TerminalStatus.Closed]) {
      const result = validateTerminalInput(
        terminal({
          verificationSource: VerificationSource.OpenDataImport,
          status,
          closedDate: '2026-11-30',
        }),
        options,
      );
      expect(result.success).toBe(false);
      expect(result.errors).toContainEqual({
        field: 'status',
        messageKey: 'validation.openDataIsDraft',
      });
    }

    const draft = validateTerminalInput(
      terminal({ verificationSource: VerificationSource.OpenDataImport, status: 'Draft' }),
      options,
    );
    expect(draft.data.status).toBe(TerminalStatus.Draft);
  });

  it('rejects unknown enum values', () => {
    const result = validateTerminalInput(
      terminal({ status: 'Open', verificationSource: 'Rumour' }),
      options,
    );
    expect(fieldsOf(result)).toEqual(expect.arrayContaining(['status', 'verificationSource']));
  });
});

describe('validateDestinationInput / validatePlaceInput', () => {
  it('accepts a bilingual destination and trims names', () => {
    const result = validateDestinationInput({ nameEn: ' DEV Ayat ', nameAm: 'ዴቭ አያት' });
    expect(result).toEqual({ success: true, data: { nameEn: 'DEV Ayat', nameAm: 'ዴቭ አያት' } });
  });

  it('validates place type and coordinates', () => {
    const result = validatePlaceInput({
      nameEn: 'DEV Place',
      nameAm: 'ዴቭ ቦታ',
      type: 'Village',
      lat: 10,
      lng: 38.7,
    });
    expect(fieldsOf(result)).toEqual(['type', 'lat']);
  });
});

describe('todayInAddisAbaba', () => {
  it('uses East Africa Time (UTC+3)', () => {
    expect(todayInAddisAbaba(new Date('2026-12-01T21:30:00Z'))).toBe('2026-12-02');
    expect(todayInAddisAbaba(new Date('2026-12-01T20:59:00Z'))).toBe('2026-12-01');
  });
});

describe('field error parameters', () => {
  it('adds { max } only to "too long" errors, not to coordinate range errors', () => {
    const result = validateTerminalInput(terminal({ lng: 39.5 }), options);
    expect(result.errors).toEqual([{ field: 'lng', messageKey: 'validation.outsideAddisAbaba' }]);
  });
});
