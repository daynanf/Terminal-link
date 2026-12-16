/**
 * Errors that map to an HTTP response. Throw them from controllers/services; errorHandler formats them.
 *
 * Response body format for every error (documented in docs/api-reference.md):
 *   { "error": { "code": "VALIDATION_FAILED", "message": "...", "fields": [{ "field": "nameAm", "messageKey": "validation.required" }] } }
 */
export class HttpError extends Error {
  /**
   * @param {number} status
   * @param {string} code      machine-readable, UPPER_SNAKE_CASE
   * @param {string} message   English, for developers (the UI shows translated text)
   * @param {Array<{field: string, messageKey: string}>} [fields]
   */
  constructor(status, code, message, fields) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    this.code = code;
    this.fields = fields;
  }
}

export const badRequest = (message, fields) => new HttpError(400, 'BAD_REQUEST', message, fields);
export const validationFailed = (fields) =>
  new HttpError(422, 'VALIDATION_FAILED', 'One or more fields are invalid.', fields);
export const unauthorized = () => new HttpError(401, 'UNAUTHORIZED', 'Sign in required.');
export const forbidden = () => new HttpError(403, 'FORBIDDEN', 'Not allowed.');
export const notFound = (what = 'Resource') =>
  new HttpError(404, 'NOT_FOUND', `${what} not found.`);

/** Placeholder used by stub routes until their task is done. Remove the call when you implement the route. */
export const notImplemented = (taskId) =>
  new HttpError(501, 'NOT_IMPLEMENTED', `Not implemented yet (${taskId}).`);
