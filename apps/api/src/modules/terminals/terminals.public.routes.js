/**
 * GET /api/v1/terminals/:id: public detail card data (US-03, FR9, UC03).
 * Owner: T-3.2 (Gebremariam Godad). Contract: docs/api-reference.md#get-apiv1terminalsid.
 *
 * Draft terminals are 404 (never shown to passengers). No personal data, no admin fields.
 */
import { Router } from 'express';
import { DIRECTORY_CACHE_SECONDS, deriveFreshness, todayInAddisAbaba } from '@terminallink/shared';
import { config } from '../../config/env.js';
import { notFound } from '../../lib/httpErrors.js';
import { parseId } from '../../lib/ids.js';
import { rejectLocationParams } from '../../middleware/rejectLocationParams.js';
import { photoUrl } from '../photos/photos.routes.js';
import * as terminals from './terminals.repository.js';

export const terminalsPublicRouter = Router();

terminalsPublicRouter.get('/:terminalId', rejectLocationParams, async (req, res) => {
  const terminal = await terminals.findPublicDetailById(parseId(req.params.terminalId, 'Terminal'));
  if (!terminal) throw notFound('Terminal');

  const { photos, ...rest } = terminal;
  res.set('Cache-Control', `public, max-age=${DIRECTORY_CACHE_SECONDS}`);
  res.json({
    ...rest,
    freshness: deriveFreshness(terminal, todayInAddisAbaba(), config.settings.freshnessDays),
    // Newest first: the detail card opens on the latest photo and can swipe to older ones.
    photos: photos.map((photo) => ({ url: photoUrl(photo.id), takenDate: photo.takenDate })),
  });
});
