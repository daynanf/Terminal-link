/**
 * Admin destinations, used by the terminal editor's destination picker (FR26, T-1.3).
 * Owner: T-1.2 (Dinu Zeynu).
 *
 *   GET  /api/v1/admin/destinations
 *   POST /api/v1/admin/destinations   { nameEn, nameAm }  -> 201
 */
import { Router } from 'express';
import { validateDestinationInput } from '@terminallink/shared';
import { validationFailed } from '../../lib/httpErrors.js';
import { UNIQUE_VIOLATION } from '../../lib/ids.js';
import * as destinations from './destinations.repository.js';
import { clearDirectoryCache } from '../directory/directory.controller.js';

export const destinationsAdminRouter = Router();

destinationsAdminRouter.get('/', async (_req, res) => {
  res.json(await destinations.findAll());
});

destinationsAdminRouter.post('/', async (req, res) => {
  const result = validateDestinationInput(req.body);
  if (!result.success) throw validationFailed(result.errors);
  try {
    const destination = await destinations.create(result.data);
    clearDirectoryCache();
    res.status(201).json(destination);
  } catch (error) {
    if (error.code === UNIQUE_VIOLATION) {
      throw validationFailed([{ field: 'nameEn', messageKey: 'validation.alreadyExists' }]);
    }
    throw error;
  }
});
