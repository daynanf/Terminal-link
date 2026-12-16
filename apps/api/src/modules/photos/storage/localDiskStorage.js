/**
 * Development photo storage: files under PHOTO_STORAGE_DIR (git-ignored).
 * Owner: T-3.2 (Gebremariam Godad).
 */
import { notImplemented } from '../../../lib/httpErrors.js';

export function createLocalDiskStorage(directory) {
  return {
    async save(key, data, contentType) {
      // TODO(T-3.2): mkdir -p directory, write data to path.join(directory, key). Reject keys containing '..'.
      void key;
      void data;
      void contentType;
      throw notImplemented(`T-3.2 local storage save (${directory})`);
    },
    async read(key) {
      void key;
      throw notImplemented('T-3.2 local storage read');
    },
  };
}
