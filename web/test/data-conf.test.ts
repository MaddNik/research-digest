// @vitest-environment node
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import {
  continentOf,
  countryOf,
  endOf,
  mergeConferenceText,
  mergeConferences,
  parseConferenceYaml,
  readConferences,
  toConference,
  type RawConference,
} from '../scripts/data/conferences';
import { buildData } from '../scripts/build-data';
import { ADDITIONS, ORIGINAL, fixtureConferences } from './confFixture';
import { tmpRoot } from './tmpRoot';

const ROOT = resolve(__dirname, '../..');
const TMP = tmpRoot();

describe('date, country and continent parsing', () => {
  it('reads the end date from the dates string', () => {
    expect(endOf('March 1 to 4, 2027')).toBe('2027-03-04');
    expect(endOf('January 30 to February 4, 2027')).toBe('2027-02-04');
    expect(endOf('March 7 to 11, 2027 (exhibition March 9 to 11)')).toBe('2027-03-11');
    expect(endOf('April 4, 2027')).toBe('2027-04-04');
    expect(endOf('July 2027, exact dates to be announced')).toBeUndefined();
    expect(endOf('September 4 to 8, 2026, to be announced')).toBeUndefined();
    expect(endOf('Spring 2027')).toBeUndefined();
  });

  it('takes the country from the last comma part of the location', () => {
    expect(countryOf('Taipei, Taiwan')).toBe('Taiwan');
    expect(countryOf('Accra Beach Hotel and Spa, Barbados')).toBe('Barbados');
    expect(countryOf('Online')).toBe('Online');
    expect(countryOf('')).toBe('');
  });

  it('maps countries to continents', () => {
    expect(continentOf('USA')).toBe('North America');
    expect(continentOf('Panama')).toBe('North America');
    expect(continentOf("Cote d'Ivoire")).toBe('Africa');
    expect(continentOf('New Zealand')).toBe('Oceania');
    expect(continentOf('Atlantis')).toBeUndefined();
  });
});

describe('merge of the original 14 with the 55 verified additions', () => {
  const original = parseConferenceYaml(ORIGINAL, 'fixture');
  const merged = mergeConferences(original, ADDITIONS);
  const confs = merged.map((c) => toConference(c, 'merged'));

  it('gives 69 events with the brief per-continent counts', () => {
    expect(original).toHaveLength(14);
    expect(confs).toHaveLength(69);
    const by: Record<string, number> = {};
    for (const c of confs) by[c.continent] = (by[c.continent] ?? 0) + 1;
    expect(by).toEqual({ 'North America': 34, Europe: 16, Asia: 15, Oceania: 2, 'South America': 1, Africa: 1 });
    expect(new Set(confs.map((c) => c.domain))).toEqual(new Set(['Semiconductor', 'Photonics', 'Cryptography']));
  });

  it('agrees with the continent, country and end stored in the additions', () => {
    for (const c of confs) expect(continentOf(c.country), c.name).toBe(c.continent);
    for (const a of ADDITIONS) {
      const c = confs.find((x) => x.name === a.name)!;
      expect(c.country, a.name).toBe(a.country);
      if (!c.tba) expect(c.end, a.name).toBe(a.end);
    }
  });

  it('drops verified_from and country, keeps the YAML keys, and adds end', () => {
    for (const c of merged) {
      expect(c).not.toHaveProperty('verified_from');
      expect(c).not.toHaveProperty('country');
      expect(c).not.toHaveProperty('submission', '');
    }
    const ofc = merged.find((c) => c.name.startsWith('OFC 2027'))!;
    expect(ofc.end).toBe('2027-03-11');
  });

  it('marks ACISP 2027 as to be announced with no end', () => {
    const acisp = confs.find((c) => c.name.startsWith('ACISP 2027'))!;
    expect(acisp.tba).toBe(true);
    expect(acisp.end).toBeUndefined();
    expect(merged.find((c) => c.name.startsWith('ACISP 2027'))).not.toHaveProperty('end');
  });

  it('is idempotent on data and on file text', () => {
    expect(mergeConferences(merged, ADDITIONS)).toEqual(merged);
    const once = mergeConferenceText(ORIGINAL, ADDITIONS);
    expect(mergeConferenceText(once, ADDITIONS)).toBe(once);
  });

  it('writes YAML that reads back to the same entries, keeping the original 14 unchanged apart from end', () => {
    const text = mergeConferenceText(ORIGINAL, ADDITIONS);
    expect(parseConferenceYaml(text, 'text')).toEqual(merged);
    const strip = ({ end: _e, ...rest }: RawConference) => rest;
    expect(merged.slice(0, 14).map(strip)).toEqual(original.map(strip));
    expect(text).toContain('  start: 2027-03-01\n  end: 2027-03-04\n');
    expect(text.startsWith('# Conferences to track')).toBe(true);
    expect(text).toContain('Cryptography');
  });
});

describe('fixture conferences (the merged file as approved)', () => {
  const confs = fixtureConferences();

  it('holds PKC 2027 in Taipei, 2027-03-01 to 2027-03-04', () => {
    const pkc = confs.find((c) => c.name.startsWith('PKC 2027'));
    expect(pkc).toMatchObject({ start: '2027-03-01', end: '2027-03-04', country: 'Taiwan', tba: false });
    expect(pkc!.location).toContain('Taipei');
  });

  it('holds ACISP 2027 as to be announced with no end', () => {
    const acisp = confs.find((c) => c.name.startsWith('ACISP 2027'));
    expect(acisp?.tba).toBe(true);
    expect(acisp?.end).toBeUndefined();
  });
});

// The live file changes with the monthly refresh: shape checks only, no names or counts.
describe('real _data/conferences.yml', () => {
  const confs = readConferences(ROOT);

  it('parses, every entry passes toConference, and is sorted by start', () => {
    expect(confs.length).toBeGreaterThan(0);
    for (const c of confs) expect(c.start, c.name).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    for (let i = 1; i < confs.length; i++) expect(confs[i - 1].start <= confs[i].start).toBe(true);
  });
});

describe('test scratch folder', () => {
  // Synthetic folders only: a CI checkout has no project layout around web/, so nothing here may assume one.
  it('is <dir>/tmp for a folder holding CONTEXT.md, else a folder under the OS temp dir', () => {
    mkdirSync(TMP, { recursive: true });
    const withCtx = mkdtempSync(join(TMP, 'layout-'));
    const without = mkdtempSync(join(TMP, 'bare-'));
    try {
      writeFileSync(join(withCtx, 'CONTEXT.md'), '# test\n');
      expect(tmpRoot(withCtx)).toBe(join(withCtx, 'tmp'));
      expect(tmpRoot(without)).toBe(join(tmpdir(), 'research-digest-tests'));
    } finally {
      rmSync(withCtx, { recursive: true, force: true });
      rmSync(without, { recursive: true, force: true });
    }
  });
});

describe('readConferences errors and build wiring', () => {
  mkdirSync(TMP, { recursive: true });
  const root = mkdtempSync(join(TMP, 'conf-'));
  afterAll(() => rmSync(root, { recursive: true, force: true }));

  it('returns [] when the file is missing', () => {
    expect(readConferences(root)).toEqual([]);
  });

  it('stops with an error naming the entry on a bad start date or unknown domain', () => {
    mkdirSync(join(root, '_data'), { recursive: true });
    const file = join(root, '_data', 'conferences.yml');
    writeFileSync(file, '- name: "X 2027"\n  domain: Semiconductor\n  continent: Europe\n  location: "A, Spain"\n  dates: "May 1, 2027"\n  start: May\n');
    expect(() => readConferences(root)).toThrow(/X 2027.*start/);
    writeFileSync(file, '- name: "Y 2027"\n  domain: Biology\n  continent: Europe\n  location: "A, Spain"\n  dates: "May 1, 2027"\n  start: 2027-05-01\n');
    expect(() => readConferences(root)).toThrow(/Y 2027.*domain/);
    rmSync(file);
  });

  it('stops naming the entry on a url that is not http(s); an empty url is allowed', () => {
    const base = { name: 'U 2027', domain: 'Photonics', location: 'Kyoto, Japan', dates: 'May 1, 2027', start: '2027-05-01', about: '' };
    expect(toConference({ ...base, url: '' }, 't').url).toBe('');
    expect(toConference({ ...base, url: 'http://u.example' }, 't').url).toBe('http://u.example');
    expect(() => toConference({ ...base, url: 'javascript:alert(1)' }, 'conferences.yml')).toThrow(/conferences\.yml.*U 2027.*url.*http/);
    expect(() => toConference({ ...base, url: 'www.u.example' }, 'conferences.yml')).toThrow(/U 2027.*url/);
  });

  it('uses a valid stored end (YYYY-MM-DD, not before start) first, else the end parsed from the dates', () => {
    const base = { name: 'E 2027', domain: 'Photonics', location: 'Kyoto, Japan', start: '2027-05-01', about: '', url: '' };
    // Unparseable dates with a stored end: the stored end, not to be announced.
    expect(toConference({ ...base, dates: 'Spring 2027', end: '2027-05-03' }, 't')).toMatchObject({ end: '2027-05-03', tba: false });
    // The stored end wins over the dates string.
    expect(toConference({ ...base, dates: 'May 1 to 2, 2027', end: '2027-05-04' }, 't')).toMatchObject({ end: '2027-05-04', tba: false });
    // Invalid or earlier stored ends fall back to the dates.
    for (const end of ['2027-05-32', '2027-04-30', 'May 4', ''])
      expect(toConference({ ...base, dates: 'May 1 to 2, 2027', end }, 't'), end).toMatchObject({ end: '2027-05-02', tba: false });
    // A one-day event may end on its start.
    expect(toConference({ ...base, dates: 'Spring 2027', end: '2027-05-01' }, 't').end).toBe('2027-05-01');
    // Unparseable dates and no valid end: to be announced. Dates that say "to be announced" stay so.
    expect(toConference({ ...base, dates: 'Spring 2027', end: 'soon' }, 't')).toMatchObject({ tba: true });
    expect(toConference({ ...base, dates: 'Spring 2027', end: 'soon' }, 't')).not.toHaveProperty('end');
    const tba = toConference({ ...base, dates: 'May 2027, exact dates to be announced', end: '2027-05-03' }, 't');
    expect(tba.tba).toBe(true);
    expect(tba).not.toHaveProperty('end');
  });

  it('falls back to continentOf when continent is missing', () => {
    writeFileSync(
      join(root, '_data', 'conferences.yml'),
      '- name: "Z 2027"\n  domain: Photonics\n  location: "Kyoto, Japan"\n  dates: "May 1 to 2, 2027"\n  start: 2027-05-01\n',
    );
    expect(readConferences(root)[0]).toMatchObject({ continent: 'Asia', country: 'Japan', end: '2027-05-02', tba: false });
    rmSync(join(root, '_data', 'conferences.yml'));
  });

  it('fills index.confs in buildData', () => {
    const out = join(root, 'out');
    const { index } = buildData(ROOT, out);
    expect(index.confs.length).toBe(readConferences(ROOT).length);
    expect(JSON.parse(readFileSync(join(out, 'data', 'index.json'), 'utf8')).confs.length).toBe(index.confs.length);
  }, 120_000); // buildData also renders the deep summaries' maths
});
