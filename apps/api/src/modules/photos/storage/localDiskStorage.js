/**
 * Photo storage on the local disk under PHOTO_STORAGE_DIR (git-ignored). Used in development
 * (PHOTO_STORAGE=disk, the default).
 * Owner: T-3.2 (Gebremariam Godad).
 */
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { assertSafeKey } from './photoKeys.js';

const pathFor = (directory, key) => join(resolve(directory), assertSafeKey(key));

export function createLocalDiskStorage(directory) {
  return {
    async save(key, data) {
      await mkdir(resolve(directory), { recursive: true });
      await writeFile(pathFor(directory, key), data);
    },
    async read(key) {
      try {
        return await readFile(pathFor(directory, key));
      } catch (error) {
        if (error.code === 'ENOENT') return null;
        throw error;
      }
    },
    async remove(key) {
      await rm(pathFor(directory, key), { force: true });
    },
  };
}
