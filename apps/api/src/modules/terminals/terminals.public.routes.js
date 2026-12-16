/**
 * GET /api/v1/terminals/:id: public detail card data (US-03, FR9, UC03).
 * Owner: T-3.2 (Gebremariam Godad). Contract: docs/api-reference.md#get-apiv1terminalsid.
 *
 * TODO(T-3.2): return 404 for unknown ids AND for Draft terminals (never shown to passengers);
 * include hub, served destinations with boarding notes, latest photo { url, takenDate },
 * lastVerifiedDate, verificationSource and derived freshness. No personal data.
 */
import { Router } from 'express';
import { rejectLocationParams } from '../../middleware/rejectLocationParams.js';
import { notImplemented } from '../../lib/httpErrors.js';

export const terminalsPublicRouter = Router();

terminalsPublicRouter.get('/:terminalId', rejectLocationParams, (_req, _res, next) => {
  next(notImplemented('T-3.2 terminal detail'));
});
