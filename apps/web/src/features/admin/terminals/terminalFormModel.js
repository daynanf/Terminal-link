/**
 * Pure helpers behind the terminal editor (T-1.3): form values <-> API input, field errors, and
 * the photo rules the browser can check before uploading. Kept out of the component so they are
 * easy to test.
 *
 * Form values are strings (what inputs hold); the API input uses numbers and nulls. Validation is
 * validateTerminalInput() from @terminallink/shared: the SAME rules as the server (US-01 AC2).
 */
import {
  PHOTO_ALLOWED_TYPES,
  PHOTO_MAX_BYTES,
  PHOTO_MAX_FILES_PER_SAVE,
  TerminalStatus,
  VerificationSource,
  validateTerminalInput,
} from '@terminallink/shared';

export const emptyDestinationRow = () => ({
  destinationId: '',
  boardingNoteEn: '',
  boardingNoteAm: '',
});

export function emptyValues(today) {
  return {
    nameEn: '',
    nameAm: '',
    hubId: '',
    lat: '',
    lng: '',
    locationDescriptionEn: '',
    locationDescriptionAm: '',
    status: TerminalStatus.Draft,
    closedDate: '',
    lastVerifiedDate: today,
    verificationSource: VerificationSource.FieldVisit,
    verificationReference: '',
    servedDestinations: [emptyDestinationRow()],
  };
}

const text = (value) => (value === null || value === undefined ? '' : String(value));

/** Values for editing a terminal returned by GET /api/v1/admin/terminals/:id. */
export function valuesFromTerminal(terminal) {
  return {
    nameEn: text(terminal.nameEn),
    nameAm: text(terminal.nameAm),
    hubId: text(terminal.hubId),
    lat: text(terminal.lat),
    lng: text(terminal.lng),
    locationDescriptionEn: text(terminal.locationDescriptionEn),
    locationDescriptionAm: text(terminal.locationDescriptionAm),
    status: terminal.status,
    closedDate: text(terminal.closedDate),
    lastVerifiedDate: text(terminal.lastVerifiedDate),
    verificationSource: terminal.verificationSource,
    verificationReference: text(terminal.verificationReference),
    servedDestinations: terminal.servedDestinations.length
      ? terminal.servedDestinations.map((served) => ({
          destinationId: text(served.destinationId),
          boardingNoteEn: text(served.boardingNoteEn),
          boardingNoteAm: text(served.boardingNoteAm),
        }))
      : [emptyDestinationRow()],
  };
}

/** '' -> undefined (so the schema says "required"), anything else -> a number (NaN -> "number"). */
const numberOrUndefined = (value) => (String(value).trim() === '' ? undefined : Number(value));

/** The body for POST/PUT /api/v1/admin/terminals. */
export function toInput(values) {
  return {
    ...values,
    hubId: numberOrUndefined(values.hubId),
    lat: numberOrUndefined(values.lat),
    lng: numberOrUndefined(values.lng),
    closedDate: values.closedDate || null,
    verificationReference: values.verificationReference || null,
    servedDestinations: values.servedDestinations.map((row) => ({
      ...row,
      destinationId: numberOrUndefined(row.destinationId),
    })),
  };
}

/** [{ field, messageKey, params }] -> { 'servedDestinations.0.destinationId': {...}, ... } */
export function errorsByField(errors = []) {
  return Object.fromEntries(errors.map((error) => [error.field, error]));
}

/**
 * Browser-side photo checks (the server checks again): type and size. With several photos chosen
 * the admin must know WHICH one is wrong, so the message names the file instead of "Photo".
 */
export function checkPhotoFile(file) {
  if (!file) return null;
  const params = file.name ? { field: file.name } : undefined;
  if (!PHOTO_ALLOWED_TYPES.includes(file.type)) {
    return { field: 'photo', messageKey: 'validation.photoType', params };
  }
  if (file.size > PHOTO_MAX_BYTES) {
    return { field: 'photo', messageKey: 'validation.photoTooLarge', params };
  }
  return null;
}

/** The photos chosen for one Save (T-1.3): at most PHOTO_MAX_FILES_PER_SAVE, each checked. */
export function checkPhotoFiles(files = []) {
  if (files.length > PHOTO_MAX_FILES_PER_SAVE) {
    return {
      field: 'photo',
      messageKey: 'validation.tooManyPhotos',
      params: { max: PHOTO_MAX_FILES_PER_SAVE },
    };
  }
  for (const file of files) {
    const error = checkPhotoFile(file);
    if (error) return error;
  }
  return null;
}

/**
 * Everything the editor checks before sending.
 * @returns {{ success: true, data: object } | { success: false, errors: object[] }}
 */
export function validateForm(values, { photoFiles = [], getToday } = {}) {
  const result = validateTerminalInput(toInput(values), getToday ? { getToday } : undefined);
  const errors = result.success ? [] : [...result.errors];

  // The site photo is optional, also for an Active terminal (team decision, README §14): the
  // detail card says "no photo yet" until one is added. Only chosen files are checked.
  const photoError = checkPhotoFiles(photoFiles);
  if (photoError) errors.push(photoError);

  return errors.length ? { success: false, errors } : { success: true, data: result.data };
}
