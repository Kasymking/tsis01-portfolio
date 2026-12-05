#!/usr/bin/env node
/**
 * npm run check: verifies the four dictionaries (AC-07, TC-04, NFR-07).
 *   - kk.json, ru.json, en.json and tr.json have exactly the same keys
 *   - no value is empty
 *   - no value still holds a TODO, "Lorem ipsum" or a [bracketed placeholder]
 *   - the Kazakh file really uses Kazakh letters (a sign it is not a copy of Russian)
 * Exits with code 1 when anything fails.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'src', 'i18n');
const langs = ['kk', 'ru', 'en', 'tr'];

function flatten(obj, prefix = '', out = {}) {
  for (const [key, value] of Object.entries(obj)) {
    const full = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === 'object') flatten(value, full, out);
    else out[full] = value;
  }
  return out;
}

const dicts = Object.fromEntries(
  langs.map((l) => [l, flatten(JSON.parse(readFileSync(path.join(dir, `${l}.json`), 'utf8')))]),
);

const problems = [];
const allKeys = new Set(langs.flatMap((l) => Object.keys(dicts[l])));

for (const key of allKeys) {
  for (const l of langs) {
    if (!(key in dicts[l])) problems.push(`${l}.json: missing key "${key}"`);
  }
}
for (const l of langs) {
  for (const [key, value] of Object.entries(dicts[l])) {
    if (typeof value !== 'string') problems.push(`${l}.json: "${key}" is not a string`);
    else if (!value.trim()) problems.push(`${l}.json: "${key}" is empty`);
    else if (/\bTODO\b|lorem ipsum|\[[^\]]+\]/i.test(value)) problems.push(`${l}.json: "${key}" holds a placeholder: ${value}`);
  }
}
const kazakhLetters = /[әғқңөұүһі]/i;
const kkText = Object.values(dicts.kk).join(' ');
if (!kazakhLetters.test(kkText)) problems.push('kk.json: no Kazakh letters found (Ә Ғ Қ Ң Ө Ұ Ү Һ І)');

for (const l of langs) {
  console.log(`  src/i18n/${l}.json  ${Object.keys(dicts[l]).length} keys`);
}
if (problems.length) {
  console.error(`\n✗ ${problems.length} problem(s):`);
  for (const p of problems) console.error(`  - ${p}`);
  process.exit(1);
}
console.log(`\n✓ ${allKeys.size} keys in ${langs.join(', ')}: same keys, none empty, no placeholders.`);
