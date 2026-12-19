/**
 * Photo storage behind one small interface, so development (local disk) and staging/production can
 * differ without changing other code.
 *
 * Interface every driver implements:
 *   save(key: string, data: Buffer): Promise<void>
 *   read(key: string): Promise<Buffer | null>
 *   remove(key: string): Promise<void>
 *
 * Owner: T-3.2 (Gebremariam Godad); production storage with T-2.6 (see docs/deployment.md).
 */
import { createLocalDiskStorage } from './localDiskStorage.js';
import { config } from '../../../config/env.js';
import { logger } from '../../../lib/logger.js';

let storage;

export function getPhotoStorage() {
  if (!storage) {
    if (config.isProduction) {
      logger.warn(
        'Photos are stored on the server disk. On free hosting tiers this disk may be wiped on redeploy: ' +
          'mount a persistent disk at PHOTO_STORAGE_DIR (docs/deployment.md).',
      );
    }
    storage = createLocalDiskStorage(config.photoStorageDir);
  }
  return storage;
}

/** Tests replace the storage (e.g. a temporary directory). */
export function usePhotoStorage(replacement) {
  storage = replacement;
}
