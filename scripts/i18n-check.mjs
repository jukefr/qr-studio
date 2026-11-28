#!/usr/bin/env node
/**
 * Translation gate. Reads messages/en.json and every entry in TRANSLATIONS,
 * then fails when a locale is missing, has a different shape, or is still a
 * byte-for-byte copy of English.
 *
 * This is deliberately not part of `verify`: the eleven starting files are
 * copies, and the build has to work while they are translated. Run it before
 * a deploy, once the copy in a locale is real.
 */
import { existsSync, readFileSync } from 'node:fs';

const root = new URL('..', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
const enText = read('messages/en.json');
const en = JSON.parse(enText);

// The TRANSLATIONS map is the source of truth for what this build serves.
// Parse it rather than keeping a second list here that can drift.
const translationsSource = read('lib/i18n/messages.ts');
const locales = [
  ...translationsSource.matchAll(
    /^\s{2}([a-z]{2}):\s*\(\)\s*=>\s*import\('@\/messages\/([a-z]{2})\.json'\)/gm,
  ),
].map((match) => match[1]);

const errors = [];

if (!locales.length) {
  errors.push('lib/i18n/messages.ts has no TRANSLATIONS entries.');
}

/** Flatten an object into sorted paths. Arrays are one path carrying their length. */
function flatten(value, prefix = '', out = new Map()) {
  if (Array.isArray(value)) {
    out.set(prefix, `array:${value.length}`);
    return out;
  }
  if (value && typeof value === 'object') {
    for (const [key, child] of Object.entries(value)) {
      flatten(child, prefix ? `${prefix}.${key}` : key, out);
    }
    return out;
  }
  out.set(prefix, typeof value);
  return out;
}

const enShape = flatten(en);

for (const locale of locales) {
  const path = `messages/${locale}.json`;
  if (!existsSync(new URL(path, root))) {
    errors.push(`${path}: missing file`);
    continue;
  }

  const text = read(path);
  if (text === enText) {
    errors.push(`${path}: identical to messages/en.json, not translated yet`);
  }

  let messages;
  try {
    messages = JSON.parse(text);
  } catch (error) {
    errors.push(`${path}: invalid JSON (${error.message})`);
    continue;
  }

  const shape = flatten(messages);
  const missing = [...enShape.keys()].filter((key) => !shape.has(key));
  const extra = [...shape.keys()].filter((key) => !enShape.has(key));
  const wrongLength = [...enShape.entries()].filter(
    ([key, kind]) => shape.has(key) && shape.get(key) !== kind,
  );

  for (const key of missing) errors.push(`${path}: missing key ${key}`);
  for (const key of extra) errors.push(`${path}: extra key ${key}`);
  for (const [key, kind] of wrongLength) {
    errors.push(`${path}: ${key} is ${shape.get(key)}, English is ${kind}`);
  }
}

if (errors.length) {
  console.error(`i18n check failed (${errors.length}):`);
  for (const error of errors) console.error(`  ${error}`);
  process.exit(1);
}

console.log(`i18n check passed: ${locales.length} locales, ${enShape.size} keys each.`);
