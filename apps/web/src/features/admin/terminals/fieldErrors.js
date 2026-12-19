/** Helpers that connect form inputs to their translated error messages (US-01 AC2). */

/** Label key for a field path like 'servedDestinations.0.boardingNoteEn' -> 'fields.boardingNoteEn'. */
export const fieldLabelKey = (field) =>
  `fields.${String(field)
    .split('.')
    .filter((part) => !/^\d+$/.test(part))
    .at(-1)}`;

export const errorId = (formId, field) => `${formId}-error-${String(field).replaceAll('.', '-')}`;

/** Props that connect an input to its error message. */
export function errorProps(formId, field, errors) {
  const error = errors[field];
  return error
    ? { 'aria-invalid': true, 'aria-describedby': errorId(formId, field) }
    : { 'aria-invalid': undefined };
}
