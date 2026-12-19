// Installs the git hooks for developers. Skipped on servers: production installs (Render runs
// `npm ci` with NODE_ENV=production, which leaves out husky itself) and CI do not need hooks.
import console from 'node:console';
import process from 'node:process';

if (process.env.NODE_ENV === 'production' || process.env.CI) process.exit(0);
const husky = (await import('husky')).default;
console.log(husky());
