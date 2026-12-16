/**
 * Photo storage behind one small interface, so development (local disk) and staging/production
 * (object storage, chosen in T-2.6 because free-tier server disks are wiped on redeploy) can differ
 * without changing any other code.
 *
 * Interface every driver implements:
 *   save(key: string, data: Buffer, contentType: string): Promise<void>
 *   read(key: string): Promise<{ data: Buffer, contentType: string } | null>
 *
 * Owner: T-3.2 (Gebremariam Godad); production driver with T-2.6 (Fikiretsion Tasew).
 */
import { createLocalDiskStorage } from './localDiskStorage.js';
import { config } from '../../../config/env.js';

export function createPhotoStorage() {
  // TODO(T-2.6/T-3.2): return the object-storage driver when config.isProduction.
  return createLocalDiskStorage(config.photoStorageDir);
}
