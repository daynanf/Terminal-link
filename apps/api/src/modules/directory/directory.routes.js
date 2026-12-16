/**
 * GET /api/v1/directory: everything the passenger site needs to find terminals ON THE DEVICE
 * (terminals, destinations, places, hubs, settings) in ONE cached request.
 *
 * Owner: T-2.4 (Dinu Zeynu). Contract: docs/api-reference.md#get-apiv1directory.
 * Rules: Active and Closed terminals only (never Draft); public fields only; <= 100 KB
 * (DIRECTORY_MAX_BYTES); Cache-Control max-age DIRECTORY_CACHE_SECONDS (NFR-5.5);
 * NO location parameters accepted (rejectLocationParams).
 */
import { Router } from 'express';
import { rejectLocationParams } from '../../middleware/rejectLocationParams.js';
import { getDirectory } from './directory.controller.js';

export const directoryRouter = Router();

directoryRouter.get('/', rejectLocationParams, async (_req, res) => {
  const directory = await getDirectory();
  // TODO(T-2.4): set Cache-Control: public, max-age=DIRECTORY_CACHE_SECONDS
  res.json(directory);
});
