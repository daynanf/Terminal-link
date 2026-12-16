/**
 * Runs one SQL file against DATABASE_URL. Used by `npm run db:seed:dev`.
 * Refuses to run when NODE_ENV=production, so development data can never reach real users.
 */
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import pg from 'pg';

const envFile = fileURLToPath(new URL('../../.env', import.meta.url));
if (existsSync(envFile)) process.loadEnvFile(envFile);

if (process.env.NODE_ENV === 'production') {
  console.error('Refusing to run SQL scripts with NODE_ENV=production.');
  process.exit(1);
}

const file = process.argv[2];
if (!file) {
  console.error('Usage: node scripts/run-sql.js <file.sql>');
  process.exit(1);
}

const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
try {
  await client.query(readFileSync(resolve(file), 'utf8'));
  console.log(`Ran ${file}`);
} finally {
  await client.end();
}
