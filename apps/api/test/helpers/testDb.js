/**
 * Test database for API tests.
 *
 *  - DATABASE_URL set (CI, or your own PostgreSQL): uses it. The public schema is DROPPED and rebuilt,
 *    so point it at a database used only for tests (e.g. terminallink_test).
 *  - Not set (most laptops): an in-process PostgreSQL (PGlite, PostgreSQL compiled to WebAssembly).
 *
 * Either way the schema comes from the real files in database/migrations, applied exactly as
 * node-pg-migrate does (the "-- Up Migration" section of each file, in file-name order).
 */
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import pg from 'pg';
import { PGlite } from '@electric-sql/pglite';
import { closePool, useDatabase } from '../../src/db/pool.js';

const migrationsDir = fileURLToPath(new URL('../../../../database/migrations', import.meta.url));

/** Splits a node-pg-migrate SQL file into its up and down parts. */
export function readMigration(file) {
  const content = readFileSync(join(migrationsDir, file), 'utf8');
  const up = content.search(/^\s*--[\s-]*up\s+migration/im);
  const down = content.search(/^\s*--[\s-]*down\s+migration/im);
  return { name: file, up: content.slice(up, down), down: content.slice(down) };
}

export const migrationFiles = () =>
  readdirSync(migrationsDir)
    .filter((file) => file.endsWith('.sql'))
    .sort();

/** Wraps PGlite in the small part of pg's Pool interface that the API uses. */
function pgliteDatabase(lite) {
  const run = async (text, params) => {
    const result = await lite.query(text, params);
    return { rows: result.rows, rowCount: result.affectedRows ?? result.rows.length };
  };
  return {
    query: run,
    exec: (sql) => lite.exec(sql),
    connect: async () => ({ query: run, release() {} }),
    end: () => lite.close(),
  };
}

function pgDatabase(url) {
  const pool = new pg.Pool({ connectionString: url, max: 4 });
  return {
    query: (t, p) => pool.query(t, p),
    exec: (sql) => pool.query(sql),
    connect: () => pool.connect(),
    end: () => pool.end(),
  };
}

/**
 * Creates a fresh, migrated database and makes the API use it.
 * Call in beforeAll(); call `close()` in afterAll() and `reset()` in beforeEach() when needed.
 */
export async function setupTestDatabase() {
  const url = process.env.DATABASE_URL;
  const db = url ? pgDatabase(url) : pgliteDatabase(new PGlite());

  if (url) await db.exec('DROP SCHEMA public CASCADE; CREATE SCHEMA public;');
  for (const file of migrationFiles()) {
    await db.exec(readMigration(file).up);
  }
  useDatabase(db);

  const tables = [
    'site_photo',
    'served_destination',
    'terminal',
    'destination',
    'place',
    'hub_area',
    'admin_account',
    '"session"',
  ];

  return {
    db,
    /** Empties every table and restarts ids at 1. */
    reset: () => db.exec(`TRUNCATE ${tables.join(', ')} RESTART IDENTITY CASCADE;`),
    close: () => closePool(),
  };
}
