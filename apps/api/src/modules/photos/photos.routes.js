/**
 * Terminal site photos (FR9, FR26, T-3.2 Gebremariam Godad).
 *
 *   POST /api/v1/admin/terminals/:id/photos   multipart upload (field "photo", JPEG/PNG <= 5 MB, takenDate)
 *   GET  /api/v1/photos/:photoId              resized image for the detail card
 *
 * TODO(T-3.2):
 *  - upload with multer (memory storage, limits.fileSize = PHOTO_MAX_BYTES, only PHOTO_ALLOWED_TYPES);
 *  - photos.service.processPhoto(): resize to <= PHOTO_MAX_EDGE_PX and strip ALL metadata (EXIF GPS);
 *  - save through storage/index.js and insert a site_photo row (terminal_id, storage_key, taken_date);
 *  - serve with a long Cache-Control (photos never change; a new photo gets a new id).
 */
import { Router } from 'express';
import { notImplemented } from '../../lib/httpErrors.js';

export const photosAdminRouter = Router();
export const photosPublicRouter = Router();

photosAdminRouter.post('/:terminalId/photos', (_req, _res, next) => {
  next(notImplemented('T-3.2 photo upload'));
});

photosPublicRouter.get('/:photoId', (_req, _res, next) => {
  next(notImplemented('T-3.2 photo delivery'));
});
