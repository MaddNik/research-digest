import type { Field } from './tokens';

/** One paper post, without its body (bodies live in data/bodies/<run-date>.json). */
export interface Post {
  slug: string;
  url: string;
  title: string;
  /** Run date, YYYY-MM-DD, from the file name prefix. */
  date: string;
  field: Field;
  tags: string[];
  link: string;
  byline: string;
  desc: string;
}

/** One weekly run: papers per field on that run date. */
export interface Run {
  date: string;
  counts: Record<Field, number>;
}

export interface TagStat {
  tag: string;
  /** Display name from _data/tag_names.yml, else the tag itself. */
  label: string;
  /** Number of posts carrying the tag. */
  count: number;
  /** Field the tag is used in most. */
  field: Field;
  /** Last run date the tag was used. */
  last: string;
  /** Posts with the tag in the last 4 runs. */
  recent: number;
  /** Posts with the tag in the 4 runs before those. */
  before: number;
}

export const CONF_DOMAINS = ['Semiconductor', 'Photonics', 'Cryptography'] as const;
export type ConfDomain = (typeof CONF_DOMAINS)[number];

/** One conference from _data/conferences.yml. */
export interface Conference {
  name: string;
  domain: ConfDomain;
  /** Host continent: the YAML value, else derived from the country. */
  continent: string;
  location: string;
  /** Last comma part of `location`. */
  country: string;
  /** Human readable dates, as written in the YAML. */
  dates: string;
  /** YYYY-MM-DD. */
  start: string;
  /** YYYY-MM-DD last day; absent when the dates are to be announced. */
  end?: string;
  about: string;
  url: string;
  submission?: string;
  earlybird?: string;
  late_deadline?: string;
  speakers?: string[];
  panel?: string;
  /** True when the dates say "to be announced" or give no parseable day. */
  tba: boolean;
}

// Item types filled in by Task 4.
export type Summary = Record<string, unknown>;
export type Tool = Record<string, unknown>;
export type TfheResource = Record<string, unknown>;

export interface SiteIndex {
  posts: Post[];
  runs: Run[];
  tags: TagStat[];
  confs: Conference[];
  sums: Summary[];
  tools: Tool[];
  tfhe: TfheResource[];
  /** ISO timestamp of the build. */
  builtAt: string;
}
