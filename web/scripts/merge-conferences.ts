// One-off (approved 2026-12-21): merges the verified additions in data/conf-additions.json into
// _data/conferences.yml, adds `end` where the dates give one, and updates the header comment.
// Idempotent: a second run leaves the file unchanged. Run: npx tsx scripts/merge-conferences.ts
import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { mergeConferenceText, parseConferenceYaml, type RawConference } from './data/conferences';

const web = resolve(fileURLToPath(import.meta.url), '../..');
const file = resolve(web, '..', '_data', 'conferences.yml');
const additions: RawConference[] = JSON.parse(readFileSync(join(web, 'scripts', 'data', 'conf-additions.json'), 'utf8'));
const before = readFileSync(file, 'utf8');
const after = mergeConferenceText(before, additions);
const count = (t: string) => parseConferenceYaml(t, file).length;
if (after.replace(/\r\n/g, '\n') === before.replace(/\r\n/g, '\n')) {
  console.log(`merge-conferences: no change (${count(before)} conferences)`);
} else {
  writeFileSync(file, after);
  console.log(`merge-conferences: ${count(before)} -> ${count(after)} conferences in ${file}`);
}
