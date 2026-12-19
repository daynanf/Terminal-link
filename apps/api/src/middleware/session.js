/**
 * Administrator sessions (FR21, NFR-10.5). Owner: T-1.4 (Gebremariam Godad).
 *
 * - Stored server-side in PostgreSQL (connect-pg-simple); the browser only holds a random id.
 * - Cookie: httpOnly, SameSite=Lax, Secure in production; idle timeout 30 minutes (rolling).
 * - Only mounted on /api/v1/admin, and nothing is stored before sign-in (saveUninitialized: false),
 *   so passengers never receive a cookie.
 */
import session from 'express-session';
import connectPgSimple from 'connect-pg-simple';
import { ADMIN_SESSION_IDLE_MINUTES } from '@terminallink/shared';
import { config } from '../config/env.js';
import { getPool } from '../db/pool.js';
import { logger } from '../lib/logger.js';

export const SESSION_COOKIE_NAME = 'tl.sid';

function defaultStore() {
  if (config.databaseUrl && !config.isTest) {
    const PgStore = connectPgSimple(session);
    return new PgStore({ pool: getPool(), tableName: 'session', pruneSessionInterval: 15 * 60 });
  }
  if (!config.isTest) {
    logger.warn('DATABASE_URL not set: admin sessions are kept in memory (development only).');
  }
  return new session.MemoryStore();
}

/** @param {{ store?: session.Store }} [options] */
export function createSessionMiddleware({ store } = {}) {
  return session({
    name: SESSION_COOKIE_NAME,
    secret: config.sessionSecret ?? 'development-only-session-secret',
    store: store ?? defaultStore(),
    resave: false,
    saveUninitialized: false,
    rolling: true,
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      secure: config.isProduction,
      maxAge: ADMIN_SESSION_IDLE_MINUTES * 60 * 1000,
    },
  });
}
