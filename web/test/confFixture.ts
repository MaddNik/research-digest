/**
 * Fixed conference data of the tests: the original 14 entries (fixtures/conferences-original.yml) merged with
 * the 55 verified additions, as the approved merge wrote _data/conferences.yml. The live file changes with the
 * monthly refresh, so page and list tests read this instead and only shape checks run on the live file.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { conferencesFrom, mergeConferences, parseConferenceYaml, type RawConference } from '../scripts/data/conferences';
import type { Conference } from '../src/lib/types';

export const ORIGINAL = readFileSync(resolve(__dirname, 'fixtures/conferences-original.yml'), 'utf8');
export const ADDITIONS: RawConference[] = JSON.parse(readFileSync(resolve(__dirname, '../scripts/data/conf-additions.json'), 'utf8'));

/** The 69 merged events, validated and sorted as readConferences returns them. */
export const fixtureConferences = (): Conference[] =>
  conferencesFrom(mergeConferences(parseConferenceYaml(ORIGINAL, 'fixture'), ADDITIONS), 'fixture');
