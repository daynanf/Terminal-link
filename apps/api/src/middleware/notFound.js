import { notFound } from '../lib/httpErrors.js';

export function notFoundHandler(req, _res, next) {
  next(notFound(`Route ${req.method} ${req.path}`));
}
