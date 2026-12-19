/**
 * Creates a pilot administrator account (there is no public sign-up).
 *   npm run db:create-admin -- --name "Full Name" --email someone@example.com
 *
 * The password is typed at a hidden prompt, twice, so it never appears in shell history.
 * In a script (no terminal), the password is read from the first line of standard input.
 * Owner: T-1.4 (Gebremariam Godad).
 */
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { createInterface } from 'node:readline';
import bcrypt from 'bcryptjs';
import pg from 'pg';
import { ADMIN_PASSWORD_MIN_LENGTH } from '@terminallink/shared';

const envFile = fileURLToPath(new URL('../../.env', import.meta.url));
if (existsSync(envFile)) process.loadEnvFile(envFile);

const { values } = parseArgs({
  options: { name: { type: 'string' }, email: { type: 'string' } },
});

function fail(message) {
  console.error(message);
  process.exit(1);
}

if (!values.name?.trim() || !values.email?.includes('@')) {
  fail('Usage: npm run db:create-admin -- --name "Full Name" --email someone@example.com');
}
if (!process.env.DATABASE_URL) fail('DATABASE_URL is not set. Copy .env.example to .env.');

/** Reads one line without echoing it when attached to a terminal. */
function askHidden(question) {
  return new Promise((resolve) => {
    const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    if (process.stdin.isTTY) {
      // Replace typed characters with nothing while the prompt is open.
      rl._writeToOutput = (text) => {
        if (text.includes(question)) process.stdout.write(question);
      };
    }
    rl.question(question, (answer) => {
      rl.close();
      if (process.stdin.isTTY) process.stdout.write('\n');
      resolve(answer);
    });
  });
}

const password = await askHidden('Password: ');
if (password.length < ADMIN_PASSWORD_MIN_LENGTH) {
  fail(`The password must have at least ${ADMIN_PASSWORD_MIN_LENGTH} characters (NFR-10.3).`);
}
if (process.stdin.isTTY && (await askHidden('Repeat password: ')) !== password) {
  fail('The passwords do not match.');
}

const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
try {
  const hash = await bcrypt.hash(password, 12);
  await client.query('INSERT INTO admin_account (name, email, password_hash) VALUES ($1, $2, $3)', [
    values.name.trim(),
    values.email.trim(),
    hash,
  ]);
  console.log(`Administrator ${values.email.trim()} created.`);
} catch (error) {
  if (error.code === '23505')
    fail(`An administrator with the email ${values.email} already exists.`);
  throw error;
} finally {
  await client.end();
}
