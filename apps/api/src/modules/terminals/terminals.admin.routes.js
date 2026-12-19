/**
 * Admin terminal endpoints (US-01, FR26, FR27). Mounted behind requireAdmin.
 * Owner: T-1.2 (Dinu Zeynu). Contract: docs/api-reference.md#admin-terminals.
 *
 *   GET    /api/v1/admin/terminals        list (all statuses)
 *   POST   /api/v1/admin/terminals        create   -> 201 + record
 *   GET    /api/v1/admin/terminals/:id    one record
 *   PUT    /api/v1/admin/terminals/:id    update   -> 200 + record
 *
 * There is no DELETE: a terminal is closed, never removed (NFR-1.8).
 */
import { Router } from 'express';
import { parseId } from '../../lib/ids.js';
import {
  createTerminal,
  getTerminal,
  listTerminals,
  updateTerminal,
} from './terminalData.controller.js';

export const terminalsAdminRouter = Router();

// Express 5 passes errors thrown in async handlers to errorHandler automatically: no try/catch needed.
terminalsAdminRouter.get('/', async (_req, res) => {
  res.json(await listTerminals());
});

terminalsAdminRouter.post('/', async (req, res) => {
  res.status(201).json(await createTerminal(req.body));
});

terminalsAdminRouter.get('/:terminalId', async (req, res) => {
  res.json(await getTerminal(parseId(req.params.terminalId, 'Terminal')));
});

terminalsAdminRouter.put('/:terminalId', async (req, res) => {
  res.json(await updateTerminal(parseId(req.params.terminalId, 'Terminal'), req.body));
});
