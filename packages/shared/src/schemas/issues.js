/**
 * Turns zod issues into the field errors the API returns and the UI translates:
 *   [{ field: 'servedDestinations.0.boardingNoteEn', messageKey: 'validation.tooLong', params: { max: 120 } }]
 * Every message in our schemas IS an i18n key, so the UI can name each field in the current language
 * (US-01 AC2, NFR-6.3).
 */

/** @typedef {{ field: string, messageKey: string, params?: Record<string, number|string> }} FieldError */

/**
 * @param {import('zod').ZodError} error
 * @returns {FieldError[]}
 */
export function toFieldErrors(error) {
  const seen = new Set();
  const errors = [];
  for (const issue of error.issues) {
    const field = issue.path.join('.');
    // Report only the first problem per field: "required" is more useful than three follow-ups.
    if (seen.has(field)) continue;
    seen.add(field);
    const messageKey = issue.message.startsWith('validation.')
      ? issue.message
      : 'validation.invalid';
    const entry = { field, messageKey };
    // Only "too long" messages show a number ("at most {{max}} characters").
    if (messageKey === 'validation.tooLong' && typeof issue.maximum !== 'undefined') {
      entry.params = { max: Number(issue.maximum) };
    }
    errors.push(entry);
  }
  return errors;
}

/**
 * Runs a schema and returns either the cleaned data or field errors. Never throws.
 * @template T
 * @param {import('zod').ZodType<T>} schema
 * @param {unknown} input
 * @returns {{ success: true, data: T } | { success: false, errors: FieldError[] }}
 */
export function validateWith(schema, input) {
  const result = schema.safeParse(input);
  return result.success
    ? { success: true, data: result.data }
    : { success: false, errors: toFieldErrors(result.error) };
}
