/**
 * Photo storage behind one small interface, so development and staging can keep photos in
 * different places without changing other code. PHOTO_STORAGE chooses the driver:
 *   disk      files under PHOTO_STORAGE_DIR (default; local development)
 *   database  table photo_file in PostgreSQL (free hosting, whose disks are wiped on restart)
 *
 * Interface every driver implements:
 *   save(key: string, data: Buffer): Promise<void>
 *   read(key: string): Promise<Buffer | null>
 *   remove(key: string): Promise<void>
 */
import { createDatabaseStorage } from './databaseStorage.js';
import { createLocalDiskStorage } from './localDiskStorage.js';
import { config } from '../../../config/env.js';
import { logger } from '../../../lib/logger.js';

let storage;

function createConfiguredStorage() {
  if (config.photoStorage === 'database') return createDatabaseStorage();
  if (config.isProduction) {
    logger.warn(
      'Photos are stored on the server disk. On free hosting this disk is wiped on restart: ' +
        'set PHOTO_STORAGE=database or mount a persistent disk at PHOTO_STORAGE_DIR (docs/deployment.md).',
    );
  }
  return createLocalDiskStorage(config.photoStorageDir);
}

export function getPhotoStorage() {
  storage ??= createConfiguredStorage();
  return storage;
}

/** Tests replace the storage (e.g. a temporary directory). */
export function usePhotoStorage(replacement) {
  storage = replacement;
}
