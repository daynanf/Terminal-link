/**
 * Terminal site photos (FR9, FR26, T-3.2 Gebremariam Godad).
 *
 *   POST /api/v1/admin/terminals/:id/photos   multipart: photo (JPEG/PNG <= 5 MB), takenDate
 *   GET  /api/v1/admin/terminals/:id/photos   photos of any terminal (editor)
 *   DELETE /api/v1/admin/terminals/:id/photos/:photoId   delete a wrong photo -> 204
 *   GET  /api/v1/admin/photos/:photoId        image of any terminal (editor preview)
 *   GET  /api/v1/photos/:photoId              image of an Active or Closed terminal (detail card)
 */
import { randomUUID } from 'node:crypto';
import { Router } from 'express';
import multer from 'multer';
import {
  PHOTO_ALLOWED_TYPES,
  PHOTO_MAX_BYTES,
  TerminalStatus,
  isIsoDate,
  todayInAddisAbaba,
} from '@terminallink/shared';
import { notFound, validationFailed } from '../../lib/httpErrors.js';
import { parseId } from '../../lib/ids.js';
import { logger } from '../../lib/logger.js';
import * as terminals from '../terminals/terminals.repository.js';
import * as photos from './photos.repository.js';
import { processPhoto } from './photos.service.js';
import { getPhotoStorage } from './storage/index.js';

export const photosAdminRouter = Router();
export const photoFilesAdminRouter = Router();
export const photosPublicRouter = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: PHOTO_MAX_BYTES, files: 1, fields: 5 },
  fileFilter: (_req, file, accept) => accept(null, PHOTO_ALLOWED_TYPES.includes(file.mimetype)),
});

/** Photos never change (a new photo gets a new id), so browsers may keep them for a long time. */
const IMMUTABLE = 'public, max-age=31536000, immutable';

const photoUrl = (id) => `/api/v1/photos/${id}`;

photosAdminRouter.post('/:terminalId/photos', upload.single('photo'), async (req, res) => {
  const terminalId = parseId(req.params.terminalId, 'Terminal');
  if (!(await terminals.findById(terminalId))) throw notFound('Terminal');

  const errors = [];
  if (!req.file) errors.push({ field: 'photo', messageKey: 'validation.photoType' });
  const takenDate = req.body?.takenDate;
  if (!isIsoDate(takenDate))
    errors.push({ field: 'takenDate', messageKey: 'validation.invalidDate' });
  else if (takenDate > todayInAddisAbaba()) {
    errors.push({ field: 'takenDate', messageKey: 'validation.futureDate' });
  }
  if (errors.length > 0) throw validationFailed(errors);

  const processed = await processPhoto(req.file.buffer);
  const storageKey = `${randomUUID()}.jpg`;
  const storage = getPhotoStorage();
  await storage.save(storageKey, processed.data);
  try {
    const photo = await photos.create({ terminalId, storageKey, takenDate, ...processed });
    res.status(201).json({ id: photo.id, url: photoUrl(photo.id), takenDate: photo.takenDate });
  } catch (error) {
    await storage.remove(storageKey); // do not leave an orphan file behind
    throw error;
  }
});

photosAdminRouter.get('/:terminalId/photos', async (req, res) => {
  const terminalId = parseId(req.params.terminalId, 'Terminal');
  const list = await photos.findByTerminal(terminalId);
  res.json(list.map((photo) => ({ ...photo, url: `/api/v1/admin/photos/${photo.id}` })));
});

photosAdminRouter.delete('/:terminalId/photos/:photoId', async (req, res) => {
  const terminalId = parseId(req.params.terminalId, 'Terminal');
  const photoId = parseId(req.params.photoId, 'Photo');
  const storageKey = await photos.removeFromTerminal(terminalId, photoId);
  if (!storageKey) throw notFound('Photo');
  // The row is gone, so the photo is no longer shown anywhere. A file left behind by a storage
  // error is harmless (nothing points to it), so log it rather than fail the request.
  await getPhotoStorage()
    .remove(storageKey)
    .catch((error) => logger.warn({ err: error, photoId }, 'photo file not removed'));
  // TODO(US-15): record an audit entry (UC13) once the audit log exists.
  res.status(204).end();
});

async function sendPhoto(res, photo) {
  const data = photo ? await getPhotoStorage().read(photo.storageKey) : null;
  if (!data) throw notFound('Photo');
  res.set('Content-Type', photo.contentType);
  res.send(data);
}

photoFilesAdminRouter.get('/:photoId', async (req, res) => {
  const photo = await photos.findById(parseId(req.params.photoId, 'Photo'));
  res.set('Cache-Control', 'private, no-store');
  await sendPhoto(res, photo);
});

photosPublicRouter.get('/:photoId', async (req, res) => {
  const photo = await photos.findById(parseId(req.params.photoId, 'Photo'));
  // Photos of Draft terminals are never public.
  const visible = photo && photo.terminalStatus !== TerminalStatus.Draft ? photo : null;
  res.set('Cache-Control', IMMUTABLE);
  await sendPhoto(res, visible);
});

export { photoUrl };
