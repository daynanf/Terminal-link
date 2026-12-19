import multer from 'multer';
import { HttpError } from '../lib/httpErrors.js';
import { logger } from '../lib/logger.js';

/** Last middleware: turns any thrown error into the standard JSON error body. Express needs all 4 parameters. */
export function errorHandler(error, req, res, _next) {
  if (error instanceof HttpError) {
    return res.status(error.status).json({
      error: { code: error.code, message: error.message, fields: error.fields },
    });
  }

  if (error instanceof multer.MulterError) {
    const tooLarge = error.code === 'LIMIT_FILE_SIZE';
    return res.status(tooLarge ? 413 : 400).json({
      error: {
        code: tooLarge ? 'PAYLOAD_TOO_LARGE' : 'BAD_REQUEST',
        message: tooLarge ? 'The photo is larger than 5 MB.' : 'Invalid upload.',
        fields: [
          {
            field: 'photo',
            messageKey: tooLarge ? 'validation.photoTooLarge' : 'validation.invalid',
          },
        ],
      },
    });
  }

  if (error?.type === 'entity.too.large') {
    return res
      .status(413)
      .json({ error: { code: 'PAYLOAD_TOO_LARGE', message: 'Request too large.' } });
  }

  // Unknown error: log details on the server, return nothing sensitive to the client (NFR-6.7).
  logger.error({ err: error, method: req.method, path: req.path }, 'Unhandled error');
  return res.status(500).json({
    error: { code: 'INTERNAL_ERROR', message: 'Something went wrong. Please try again.' },
  });
}
