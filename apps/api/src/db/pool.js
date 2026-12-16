/**
 * One shared PostgreSQL connection pool. Repositories call `query()`; they never create their own pool.
 *
 * Rules (see README, "Code quality"):
 *  - ALWAYS use parameterised queries: query('SELECT ... WHERE id = $1', [id]). Never build SQL with
 *    string concatenation or template literals containing user input (SQL injection).
 *  - Use withTransaction() when one action writes to several tables (NFR-6.5: all or nothing).
 */
import pg from 'pg';
import { config } from '../config/env.js';

let pool;

export function getPool() {
  if (!pool) {
    if (!config.databaseUrl) {
      throw new Error('DATABASE_URL is not set. Copy .env.example to .env and fill it in.');
    }
    pool = new pg.Pool({ connectionString: config.databaseUrl, max: 10 });
  }
  return pool;
}

export function query(text, params) {
  return getPool().query(text, params);
}

/**
 * Runs `work(client)` inside BEGIN/COMMIT and rolls back on any error.
 * @template T
 * @param {(client: pg.PoolClient) => Promise<T>} work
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
  if (pool) {
    await pool.end();
    pool = undefined;
  }
}
