/**
 * Image processing for site photos (T-3.2, Gebremariam Godad).
 *
 * - Accepts JPEG or PNG only (checked on the real file content, not the file name).
 * - Applies the camera orientation, then resizes so the longer side is at most 1600 px (FR18).
 * - Re-encodes as JPEG WITHOUT any metadata: sharp drops EXIF (including GPS position) unless
 *   withMetadata() is called, which we never do (NFR-10.7).
 * Reminder (NFR-10.8, risk R5): faces and number plates must be cropped BEFORE upload.
 */
import sharp from 'sharp';
import { PHOTO_MAX_EDGE_PX } from '@terminallink/shared';
import { validationFailed } from '../../lib/httpErrors.js';

const ACCEPTED_FORMATS = new Set(['jpeg', 'png']);

/**
 * @param {Buffer} input
 * @returns {Promise<{ data: Buffer, contentType: 'image/jpeg', width: number, height: number }>}
 */
export async function processPhoto(input) {
  let format;
  try {
    format = (await sharp(input).metadata()).format;
  } catch {
    format = undefined;
  }
  if (!ACCEPTED_FORMATS.has(format)) {
    throw validationFailed([{ field: 'photo', messageKey: 'validation.photoType' }]);
  }

  const { data, info } = await sharp(input)
    .rotate()
    .resize({
      width: PHOTO_MAX_EDGE_PX,
      height: PHOTO_MAX_EDGE_PX,
      fit: 'inside',
      withoutEnlargement: true,
    })
    .jpeg({ quality: 80, mozjpeg: true })
    .toBuffer({ resolveWithObject: true });

  return { data, contentType: 'image/jpeg', width: info.width, height: info.height };
}
