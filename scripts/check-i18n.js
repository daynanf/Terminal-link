/**
 * Fails when the Amharic and English language files do not contain exactly the same keys.
 * Definition of Done: "Amharic and English strings exist for every new piece of interface text" (Agile spec §3.1).
 * Run: npm run i18n:check   (also runs in CI)
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const localesDir = join(dirname(fileURLToPath(import.meta.url)), '../apps/web/src/i18n/locales');
const languages = ['en', 'am'];

function flattenKeys(object, prefix = '') {
  return Object.entries(object).flatMap(([key, value]) => {
    const path = prefix ? `${prefix}.${key}` : key;
    return value !== null && typeof value === 'object' ? flattenKeys(value, path) : [path];
  });
}

function emptyKeys(object, prefix = '') {
  return Object.entries(object).flatMap(([key, value]) => {
    const path = prefix ? `${prefix}.${key}` : key;
    if (value !== null && typeof value === 'object') return emptyKeys(value, path);
    return typeof value === 'string' && value.trim() === '' ? [path] : [];
  });
}

const files = Object.fromEntries(
  languages.map((lang) => [
    lang,
    JSON.parse(readFileSync(join(localesDir, `${lang}.json`), 'utf8')),
  ]),
);
const keys = Object.fromEntries(languages.map((lang) => [lang, new Set(flattenKeys(files[lang]))]));

let failed = false;
for (const lang of languages) {
  for (const other of languages.filter((l) => l !== lang)) {
    const missing = [...keys[other]].filter((key) => !keys[lang].has(key));
    if (missing.length > 0) {
      failed = true;
      console.error(`\n${lang}.json is missing ${missing.length} key(s) found in ${other}.json:`);
      for (const key of missing) console.error(`  - ${key}`);
    }
  }
  const empty = emptyKeys(files[lang]);
  if (empty.length > 0) {
    failed = true;
    console.error(`\n${lang}.json has ${empty.length} empty value(s):`);
    for (const key of empty) console.error(`  - ${key}`);
  }
}

if (failed) {
  console.error(
    '\ni18n check failed: add the missing translations (see README, "Bilingual text").',
  );
  process.exit(1);
}
console.log(`i18n check passed: ${keys.en.size} keys in every language.`);
