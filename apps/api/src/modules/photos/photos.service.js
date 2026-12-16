/**
 * Image processing for site photos (T-3.2, Gebremariam Godad).
 *
 * TODO(T-3.2): use sharp: rotate() (respect orientation), resize({ width/height <= PHOTO_MAX_EDGE_PX,
 * fit: 'inside', withoutEnlargement: true }), output JPEG. sharp drops metadata unless you call
 * withMetadata() - do NOT call it (removes EXIF location, NFR-10.7/FR18).
 * Reminder (NFR-10.8, risk R5): the admin must crop faces and number plates BEFORE uploading.
 */
import { notImplemented } from '../../lib/httpErrors.js';

/** @param {Buffer} input @returns {Promise<Buffer>} */
export async function processPhoto(input) {
  void input;
  throw notImplemented('T-3.2 processPhoto');
}
