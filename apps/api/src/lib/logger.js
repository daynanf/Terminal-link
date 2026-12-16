/**
 * Structured logger (pino). Use logger.info / logger.warn / logger.error, never console.log.
 *
 * NFR-6.7: logs must NEVER contain passwords, PINs, phone numbers, session cookies or locations.
 * The redact list below removes the common ones; do not log request bodies of auth or report endpoints.
 */
import pino from 'pino';
import { config } from '../config/env.js';

export const logger = pino({
  level: config.logLevel,
  redact: {
    paths: [
      'req.headers.cookie',
      'req.headers.authorization',
      'res.headers["set-cookie"]',
      '*.password',
      '*.pin',
      '*.phone',
      '*.contactPhone',
      '*.lat',
      '*.lng',
    ],
    censor: '[redacted]',
  },
});
