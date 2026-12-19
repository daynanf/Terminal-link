/**
 * One shared PostgreSQL connection pool. Repositories call `query()`; they never create their own pool.
 *
 * Rules (see README, "Code quality"):
 *  - ALWAYS use parameterised queries: query('SELECT ... WHERE id = $1', [id]). Never build SQL with
 *    string concatenation or template literals containing user input (SQL injection).
 *  - Use withTransaction() when one action writes to several tables (NFR-6.5: all or nothing).
 *  - Cast what you SELECT to stable types (lat::float8, some_date::text, count(*)::int) so results do
 *    not depend on driver type parsing or the server time zone.
 */
import pg from 'pg';
import { config } from '../config/env.js';

/**
 * Anything with pg's Pool shape: query(text, params) and connect() -> { query, release }.
 * @typedef {{ query: Function, connect: Function, end?: Function }} Database
 */

/** @type {Database | undefined} */
let database;

export function getPool() {
  if (!database) {
    if (!config.databaseUrl) {
      throw new Error('DATABASE_URL is not set. Copy .env.example to .env and fill it in.');
    }
    database = new pg.Pool({ connectionString: config.databaseUrl, max: 10 });
  }
  return database;
}

/** Replaces the database (tests use an in-process PostgreSQL). Pass undefined to reset. */
export function useDatabase(replacement) {
  database = replacement;
}

/**
 * @param {string} text  SQL with $1, $2 … placeholders
 * @param {unknown[]} [params]
 * @returns {Promise<{ rows: any[], rowCount: number }>}
 */
export function query(text, params) {
  return getPool().query(text, params);
}

/**
 * Runs `work(client)` inside BEGIN/COMMIT and rolls back on any error.
 * @template T
 * @param {(client: { query: typeof query }) => Promise<T>} work
 * @returns {Promise<T>}
 */
export async function withTransaction(work) {
  const client = await getPool().connect();
  try {
    await client.query('BEGIN');
    const result = await work(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

export async function closePool() {
  if (database?.end) await database.end();
  database = undefined;
}
