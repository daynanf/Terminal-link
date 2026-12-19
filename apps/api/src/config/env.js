/**
 * Reads and validates environment variables ONCE at start-up. Import `config` instead of reading
 * process.env anywhere else. A missing or invalid variable stops the server with a clear message.
 */
import { z } from 'zod';
import { FRESHNESS_DAYS, NEARBY_RADIUS_M, WIDENED_RADIUS_M } from '@terminallink/shared';

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(4000),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info'),
  DATABASE_URL: z.string().url().optional(),
  SESSION_SECRET: z.string().min(16).optional(),
  PHOTO_STORAGE: z.enum(['disk', 'database']).default('disk'),
  PHOTO_STORAGE_DIR: z.string().default('./storage/photos'),
  // NFR-8.1 overrides (defaults come from @terminallink/shared).
  NEARBY_RADIUS_M: z.coerce.number().int().positive().default(NEARBY_RADIUS_M),
  WIDENED_RADIUS_M: z.coerce.number().int().positive().default(WIDENED_RADIUS_M),
  FRESHNESS_DAYS: z.coerce.number().int().positive().default(FRESHNESS_DAYS),
});

const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  console.error('Invalid environment variables:', parsed.error.flatten().fieldErrors);
  throw new Error('Invalid environment configuration. Compare your .env with .env.example.');
}

const env = parsed.data;

if (env.NODE_ENV === 'production' && (!env.DATABASE_URL || !env.SESSION_SECRET)) {
  throw new Error('DATABASE_URL and SESSION_SECRET are required in production.');
}

export const config = Object.freeze({
  env: env.NODE_ENV,
  isProduction: env.NODE_ENV === 'production',
  isTest: env.NODE_ENV === 'test',
  port: env.PORT,
  logLevel: env.LOG_LEVEL,
  databaseUrl: env.DATABASE_URL,
  sessionSecret: env.SESSION_SECRET,
  photoStorage: env.PHOTO_STORAGE,
  photoStorageDir: env.PHOTO_STORAGE_DIR,
  settings: Object.freeze({
    nearbyRadiusM: env.NEARBY_RADIUS_M,
    widenedRadiusM: env.WIDENED_RADIUS_M,
    freshnessDays: env.FRESHNESS_DAYS,
  }),
});
