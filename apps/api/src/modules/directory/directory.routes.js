/**
 * GET /api/v1/directory: everything the passenger site needs to find terminals ON THE DEVICE
 * (terminals, destinations, places, hubs, settings) in ONE cached request.
 *
 * Owner: T-2.4 (Dinu Zeynu). Contract: docs/api-reference.md#get-apiv1directory.
 * Active and Closed terminals only, public fields only, no location parameters accepted.
 */
import { Router } from 'express';
import { DIRECTORY_CACHE_SECONDS } from '@terminallink/shared';
import { rejectLocationParams } from '../../middleware/rejectLocationParams.js';
import { getDirectory } from './directory.controller.js';

export const directoryRouter = Router();

directoryRouter.get('/', rejectLocationParams, async (_req, res) => {
  const { directory } = await getDirectory();
  res.set('Cache-Control', `public, max-age=${DIRECTORY_CACHE_SECONDS}`);
  res.json(directory);
});
