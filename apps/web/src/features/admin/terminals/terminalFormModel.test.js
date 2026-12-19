import { describe, expect, it } from 'vitest';
import {
  checkPhotoFile,
  emptyValues,
  toInput,
  validateForm,
  valuesFromTerminal,
} from './terminalFormModel.js';

const getToday = () => '2026-12-01';

function validValues(overrides = {}) {
  return {
    ...emptyValues('2026-11-30'),
    nameEn: 'DEV Piassa North',
    nameAm: 'ዴቭ ፒያሳ ሰሜን',
    hubId: '1',
    lat: '9.035',
    lng: '38.751',
    servedDestinations: [{ destinationId: '2', boardingNoteEn: '', boardingNoteAm: '' }],
    ...overrides,
  };
}

const jpeg = (size = 1000) => ({ name: 'site.jpg', type: 'image/jpeg', size });

describe('terminal form model (T-1.3)', () => {
  it('turns the text of the inputs into the API input', () => {
    expect(toInput(validValues({ hubId: '', lat: 'abc' }))).toMatchObject({
      hubId: undefined,
      lat: Number.NaN,
      lng: 38.751,
      closedDate: null,
      verificationReference: null,
      servedDestinations: [{ destinationId: 2 }],
    });
  });

  it('round-trips a terminal from the API through the form values', () => {
    const terminal = {
      nameEn: 'DEV A',
      nameAm: 'ዴቭ ሀ',
      hubId: 3,
      lat: 9.01,
      lng: 38.76,
      locationDescriptionEn: null,
      locationDescriptionAm: null,
      status: 'Closed',
      closedDate: '2026-11-01',
      lastVerifiedDate: '2026-10-01',
      verificationSource: 'FieldVisit',
      verificationReference: null,
      servedDestinations: [
        { destinationId: 4, boardingNoteEn: 'DEV row 1', boardingNoteAm: null, nameEn: 'x' },
      ],
    };
    const values = valuesFromTerminal(terminal);
    expect(values).toMatchObject({ hubId: '3', lat: '9.01', locationDescriptionEn: '' });
    expect(toInput(values)).toMatchObject({ hubId: 3, lat: 9.01, closedDate: '2026-11-01' });
  });

  it('accepts a valid Draft terminal without a photo', () => {
    const result = validateForm(validValues(), { getToday });
    expect(result.success).toBe(true);
    expect(result.data).toMatchObject({ hubId: 1, lat: 9.035, status: 'Draft' });
  });

  it('requires a photo for an open terminal, unless it already has one (FR9)', () => {
    const active = validValues({ status: 'Active' });
    expect(validateForm(active, { getToday }).errors).toEqual([
      { field: 'photo', messageKey: 'validation.photoRequired' },
    ]);
    expect(validateForm(active, { getToday, existingPhotoCount: 1 }).success).toBe(true);
    expect(validateForm(active, { getToday, photoFile: jpeg() }).success).toBe(true);
  });

  it('explains that open data must be field-verified before it is published (FR27)', () => {
    const imported = validValues({ status: 'Active', verificationSource: 'OpenDataImport' });
    // Both steps of publishing are named at once: record the visit, add the site photo.
    expect(validateForm(imported, { getToday }).errors).toEqual([
      { field: 'status', messageKey: 'validation.openDataIsDraft' },
      { field: 'photo', messageKey: 'validation.photoRequired' },
    ]);

    const draft = validValues({ status: 'Draft', verificationSource: 'OpenDataImport' });
    expect(validateForm(draft, { getToday }).success).toBe(true);
  });

  it('reports the shared validation errors for each field', () => {
    const result = validateForm(
      validValues({ nameAm: 'Piassa', lat: '9.5', status: 'Closed', servedDestinations: [] }),
      { getToday },
    );
    expect(result.errors).toEqual(
      expect.arrayContaining([
        { field: 'nameAm', messageKey: 'validation.ethiopicRequired' },
        { field: 'lat', messageKey: 'validation.outsideAddisAbaba' },
        { field: 'servedDestinations', messageKey: 'validation.destinationsRequired' },
      ]),
    );
  });

  it('checks the photo type and size before uploading', () => {
    expect(checkPhotoFile(jpeg())).toBeNull();
    expect(checkPhotoFile({ type: 'image/png', size: 10 })).toBeNull();
    expect(checkPhotoFile({ type: 'image/gif', size: 10 })).toMatchObject({
      messageKey: 'validation.photoType',
    });
    expect(checkPhotoFile(jpeg(5 * 1024 * 1024 + 1))).toMatchObject({
      messageKey: 'validation.photoTooLarge',
    });
  });
});
