import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse as parseYaml } from 'yaml';
import { isRealDate } from '../../src/lib/dates';
import { checkLink } from './links';
import { CONF_DOMAINS, type ConfDomain, type Conference } from '../../src/lib/types';

/** One entry as written in _data/conferences.yml or the additions file (which also carries country and verified_from). */
export interface RawConference {
  name: string;
  domain: string;
  continent?: string;
  location: string;
  dates: string;
  start: string;
  end?: string;
  about: string;
  url: string;
  submission?: string;
  earlybird?: string;
  late_deadline?: string;
  speakers?: string[];
  panel?: string;
  country?: string;
  verified_from?: string;
}

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const RANGE = /^(\w+) (\d{1,2}) to (?:(\w+) )?(\d{1,2}), (\d{4})/;
const SINGLE = /^(\w+) (\d{1,2}), (\d{4})/;
const EVERY_DATE = new RegExp(`(${MONTHS.join('|')}) (\\d{1,2}), (\\d{4})`, 'g');
const TBA = /to be announced|\bTBA\b|\bTBD\b/i;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

function iso(year: string, month: string, day: string): string | undefined {
  const m = MONTHS.indexOf(month);
  if (m < 0) return undefined;
  return `${year}-${String(m + 1).padStart(2, '0')}-${day.padStart(2, '0')}`;
}

/** Last day (YYYY-MM-DD) from a dates string such as "March 1 to 4, 2027"; undefined when to be announced or unparseable. */
export function endOf(dates: string): string | undefined {
  if (TBA.test(dates)) return undefined;
  const r = RANGE.exec(dates);
  if (r && MONTHS.includes(r[1])) return iso(r[5], r[3] ?? r[1], r[4]);
  const s = SINGLE.exec(dates);
  if (s) return iso(s[3], s[1], s[2]);
  return undefined;
}

/** Days named in a deadline text, earliest first; a date a deadline was extended from is not one. */
export function deadlinesIn(text: string): string[] {
  const days = [...text.replace(/extended from [^)]*/g, '').matchAll(EVERY_DATE)].map((m) => iso(m[3], m[1], m[2])!);
  return [...new Set(days)].sort();
}

/** Country = last comma part of the location. */
export function countryOf(location: string): string {
  return location ? location.split(',').at(-1)!.trim() : '';
}

const CONTINENTS: Record<string, string[]> = {
  'North America': ['USA', 'United States', 'Canada', 'Mexico', 'Panama', 'Barbados', 'Costa Rica', 'Puerto Rico'],
  Europe: [
    'Austria', 'Belgium', 'Croatia', 'Czech Republic', 'Denmark', 'Finland', 'France', 'Germany', 'Greece', 'Hungary',
    'Ireland', 'Italy', 'Netherlands', 'Norway', 'Poland', 'Portugal', 'Romania', 'Spain', 'Sweden', 'Switzerland',
    'United Kingdom', 'UK', 'Estonia', 'Lithuania', 'Latvia', 'Slovenia', 'Serbia', 'Luxembourg', 'Iceland', 'Malta',
  ],
  Asia: [
    'China', 'Hong Kong', 'India', 'Israel', 'Japan', 'Singapore', 'South Korea', 'Korea', 'Taiwan', 'Thailand',
    'Vietnam', 'Malaysia', 'Indonesia', 'Philippines', 'United Arab Emirates', 'UAE', 'Qatar', 'Saudi Arabia', 'Turkey',
  ],
  Oceania: ['Australia', 'New Zealand'],
  'South America': ['Brazil', 'Argentina', 'Chile', 'Colombia', 'Peru', 'Uruguay'],
  Africa: ["Cote d'Ivoire", 'Egypt', 'Kenya', 'Morocco', 'Nigeria', 'Rwanda', 'South Africa', 'Tunisia', 'Ghana', 'Senegal'],
  Online: ['Online', 'Virtual'],
};
const CONTINENT_OF = new Map(Object.entries(CONTINENTS).flatMap(([cont, cs]) => cs.map((c) => [c, cont] as const)));

/** Continent of a country; the fallback when an entry has no `continent`. */
export function continentOf(country: string): string | undefined {
  return CONTINENT_OF.get(country);
}

const OPTIONAL = ['submission', 'earlybird', 'late_deadline'] as const;

/** Parses conferences YAML text into raw entries. `label` names the source in errors. */
export function parseConferenceYaml(text: string, label: string): RawConference[] {
  const data = parseYaml(text) ?? [];
  if (!Array.isArray(data)) throw new Error(`${label}: expected a list of conferences`);
  return data.map((entry, i) => {
    if (!entry || typeof entry !== 'object') throw new Error(`${label}: entry ${i + 1} is not a mapping`);
    return Object.fromEntries(
      Object.entries(entry).map(([k, v]) => [k, Array.isArray(v) ? v.map(String) : v == null ? '' : String(v)]),
    ) as unknown as RawConference;
  });
}

/** Entry in file form: the YAML keys only, `end` from the dates, empty optional fields left out. */
function normalize(c: RawConference): RawConference {
  const out: RawConference = { name: c.name, domain: c.domain } as RawConference;
  if (c.continent) out.continent = c.continent;
  out.location = c.location;
  out.dates = c.dates;
  out.start = c.start;
  const end = endOf(c.dates);
  if (end) out.end = end;
  out.about = c.about;
  out.url = c.url;
  for (const k of OPTIONAL) if (c[k]) out[k] = c[k];
  if (c.speakers?.length) out.speakers = c.speakers;
  if (c.panel) out.panel = c.panel;
  return out;
}

const keyOf = (c: RawConference) => c.name.split(':')[0].trim().toLowerCase();

/**
 * Existing entries in their order, then additions by start date, skipping any whose name prefix
 * (before the first colon, lower-cased) is already present. Pure and idempotent.
 */
export function mergeConferences(existing: RawConference[], additions: RawConference[]): RawConference[] {
  const merged = existing.map(normalize);
  const have = new Set(merged.map(keyOf));
  const sorted = additions.map((a, i) => [a, i] as const).sort(([a, i], [b, j]) => a.start.localeCompare(b.start) || i - j);
  for (const [a] of sorted) {
    if (have.has(keyOf(a))) continue;
    have.add(keyOf(a));
    merged.push(normalize(a));
  }
  return merged;
}

export const CONFERENCES_HEADER = `# Conferences to track (semiconductor, photonics and cryptography).
# Refreshed monthly by automation/run.py (conferences).
# Fields: name, domain (Semiconductor, Photonics or Cryptography), continent, location, dates,
# start (YYYY-MM-DD for sorting), end (YYYY-MM-DD last day; omit when the dates are to be
# announced), about, url.
# Optional: submission, earlybird, late_deadline (deadline strings), speakers (list), panel
# (string). These render as a deadlines line and a collapsible "Panel & speakers" sub-menu;
# include them only when verified and relevant.
`;

const q = (s: string) => JSON.stringify(s);

/** One entry in the file's style: quoted strings, plain domain, continent and dates. */
function toYaml(c: RawConference): string {
  const lines = [`- name: ${q(c.name)}`, `  domain: ${c.domain}`];
  if (c.continent) lines.push(`  continent: ${c.continent}`);
  lines.push(`  location: ${q(c.location)}`, `  dates: ${q(c.dates)}`, `  start: ${c.start}`);
  if (c.end) lines.push(`  end: ${c.end}`);
  lines.push(`  about: ${q(c.about)}`, `  url: ${q(c.url)}`);
  for (const k of OPTIONAL) if (c[k]) lines.push(`  ${k}: ${q(c[k]!)}`);
  if (c.speakers?.length) lines.push('  speakers:', ...c.speakers.map((s) => `    - ${q(s)}`));
  if (c.panel) lines.push(`  panel: ${q(c.panel)}`);
  return lines.join('\n') + '\n';
}

/** File text after merging `additions` into the conferences YAML `text`. Idempotent. */
export function mergeConferenceText(text: string, additions: RawConference[]): string {
  const merged = mergeConferences(parseConferenceYaml(text, 'conferences.yml'), additions);
  return [CONFERENCES_HEADER, ...merged.map(toYaml)].join('\n');
}

/**
 * Last day of an entry: a stored `end` that is a real date not before `start` first, else the end parsed from
 * `dates`. Dates that say "to be announced" give none, so the event stays to be announced whatever is stored.
 */
function endFor(c: RawConference): string | undefined {
  if (TBA.test(c.dates ?? '')) return undefined;
  if (c.end && isRealDate(c.end) && c.end >= c.start) return c.end;
  return endOf(c.dates ?? '');
}

/** Validated site entry; throws naming the entry on a missing name, bad start, unknown domain or continent, or a url that is not http(s). */
export function toConference(c: RawConference, label: string): Conference {
  const who = `${label}: conference ${JSON.stringify(c.name ?? '')}`;
  if (!c.name?.trim()) throw new Error(`${label}: conference without a name`);
  if (!ISO_DATE.test(c.start ?? '')) throw new Error(`${who}: start ${JSON.stringify(c.start)} is not YYYY-MM-DD`);
  if (!(CONF_DOMAINS as readonly string[]).includes(c.domain)) {
    throw new Error(`${who}: domain ${JSON.stringify(c.domain)} is not one of ${CONF_DOMAINS.join(', ')}`);
  }
  const country = countryOf(c.location ?? '');
  const continent = c.continent || continentOf(country);
  if (!continent) throw new Error(`${who}: no continent, and country ${JSON.stringify(country)} is not known`);
  const end = endFor(c);
  const conf: Conference = {
    name: c.name,
    domain: c.domain as ConfDomain,
    continent,
    location: c.location ?? '',
    country,
    dates: c.dates ?? '',
    start: c.start,
    about: c.about ?? '',
    url: checkLink(c.url ?? '', who, 'url', true),
    deadlines: deadlinesIn(c.submission ?? ''),
    tba: end === undefined,
  };
  if (end) conf.end = end;
  for (const k of OPTIONAL) if (c[k]) conf[k] = c[k];
  if (c.speakers?.length) conf.speakers = c.speakers;
  if (c.panel) conf.panel = c.panel;
  return conf;
}

/** Validated site entries of raw entries, sorted by start then name. `label` names the source in errors. */
export function conferencesFrom(raw: RawConference[], label: string): Conference[] {
  return raw.map((c) => toConference(c, label)).sort((a, b) => a.start.localeCompare(b.start) || a.name.localeCompare(b.name));
}

/** Conferences from `<root>/_data/conferences.yml`, sorted by start then name; [] when the file is missing. */
export function readConferences(root: string): Conference[] {
  const file = join(root, '_data', 'conferences.yml');
  if (!existsSync(file)) return [];
  return conferencesFrom(parseConferenceYaml(readFileSync(file, 'utf8'), file), file);
}
