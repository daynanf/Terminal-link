import { notFound } from './httpErrors.js';

/** Parses a positive integer route parameter; anything else is treated as "not found". */
export function parseId(value, what = 'Resource') {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0 || String(id) !== String(value)) throw notFound(what);
  return id;
}

/** PostgreSQL unique-violation error code. */
export const UNIQUE_VIOLATION = '23505';
