/**
 * Runs the SQL migrations in database/migrations with node-pg-migrate.
 *   npm run db:migrate     apply every pending migration
 *   npm run db:rollback    undo the LAST migration (development only)
 * Reads DATABASE_URL from the environment (root .env locally, CI variables in GitHub Actions).
 */
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { runner } from 'node-pg-migrate';

const envFile = fileURLToPath(new URL('../../.env', import.meta.url));
if (existsSync(envFile)) process.loadEnvFile(envFile);

if (!process.env.DATABASE_URL) {
  console.error('DATABASE_URL is not set. Copy .env.example to .env and fill it in.');
  process.exit(1);
}

const direction = process.argv[2] === 'down' ? 'down' : 'up';

await runner({
  databaseUrl: process.env.DATABASE_URL,
  dir: fileURLToPath(new URL('../migrations', import.meta.url)),
  direction,
  count: direction === 'down' ? 1 : Infinity,
  migrationsTable: 'pgmigrations',
  singleTransaction: true,
  log: (message) => console.log(message),
});
