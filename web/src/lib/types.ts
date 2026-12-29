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
  /** Why to read it first, for the few papers a run picks out. */
  pick?: string;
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
  /** Field the tag is used in most (ties: the field seen first, newest post first). */
  field: Field;
  /** Posts per field, most first; same tie rule. */
  fields: { field: Field; n: number }[];
  /** First run date the tag was used. */
  first: string;
  /** Last run date the tag was used. */
  last: string;
  /** Title of the latest post with the tag. */
  latestTitle: string;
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
  /** Days named in `submission`, YYYY-MM-DD, earliest first. */
  deadlines: string[];
  earlybird?: string;
  late_deadline?: string;
  speakers?: string[];
  panel?: string;
  /** True when the dates say "to be announced" or give no parseable day. */
  tba: boolean;
}

export const SUMMARY_GROUPS = ['FHE', 'PQC', 'Cryptography', 'Hardware security', 'Other'] as const;
export type SummaryGroup = (typeof SUMMARY_GROUPS)[number];

/** One deep summary row from _data/summaries.yml. */
export interface Summary {
  slug: string;
  title: string;
  /** YYYY-MM-DD. */
  date: string;
  group: SummaryGroup;
  tags: string[];
  sourceUrl: string;
  /** `meta_line`, else `publisher`. */
  desc: string;
  publisher: string;
  /** Original page, `/research-digest/summaries/<slug>/`. */
  url: string;
}

/** Bars of a chart: one to three a row, `size` is the share of the longest bar. */
export interface Bars {
  series: string[];
  rows: { label: string; note: string; bars: { shown: string; size: number }[] }[];
}

/** The picture beside a chapter; `scale` draws squares, `side` is the square root of the factor shown. */
export type StoryPicture = { caption: string } & (
  | ({ type: 'bars' } & Bars)
  | { type: 'share'; rows: { label: string; shown: string; size: number }[] }
  | { type: 'scale'; series: string[]; rows: { label: string; shown: string; side: number }[] }
  | { type: 'figure'; src: string }
  | { type: 'formula'; html: string }
  | { type: 'drawing'; svg: string }
);

/** Briefing and chapters of a deep summary, from summaries/<slug>/story.json (scripts/data/story.ts). All plain text. */
export interface Story {
  result: string;
  figures: { value: string; label: string }[];
  chart: ({ title: string } & Bars) | null;
  care: string[];
  /** `sections` are indexes into SummaryDoc.sections; each section is under exactly one chapter. */
  chapters: { label: string; heading: string; text: string; sections: number[]; picture: StoryPicture | null }[];
}

/** One deep summary document, written to data/summaries/<slug>.json. */
export interface SummaryDoc {
  slug: string;
  title: string;
  meta: string;
  /**
   * Split at h2. `heading` is sanitised inline HTML (maths as SVG, like `html`); `id` is a plain-text slug of it;
   * `html` is the sanitised body without the h2, in the reading layout; `words` counts a formula as one word.
   */
  sections: { id: string; heading: string; html: string; words: number }[];
  /**
   * Hidden `<svg class="math-defs">` with the glyph paths the formulas in `sections` refer to by id;
   * put it in the page once, before or beside the sections. Empty when the document has no maths.
   */
  mathDefs: string;
  counts: { tables: number; figures: number; sections: number };
  /** Null when the summary has no story; the page then shows the full text alone. */
  story: Story | null;
}

/** One open source tool from _data/resources.yml (the fields the mockup kept). */
export interface Tool {
  name: string;
  kind: string;
  org: string;
  /** Year of first release; 0 when missing. */
  year: number;
  category: string;
  license: string;
  /** One or two sentences for the row. */
  summary: string;
  url: string;
  repo: string;
}

/** One curated TFHE resource from _data/tfhe_resources.yml (tags: tfhe, fhe-fpga or both). */
export interface TfheResource {
  name: string;
  kind: string;
  year: number;
  tags: string[];
  url?: string;
  about: string;
}

export interface SiteIndex {
  posts: Post[];
  runs: Run[];
  tags: TagStat[];
  /** Keyword variants to the tag they were merged into (_data/tag_aliases.yml). */
  tagAliases: Record<string, string>;
  confs: Conference[];
  sums: Summary[];
  tools: Tool[];
  tfhe: TfheResource[];
  /** ISO timestamp of the build. */
  builtAt: string;
}
