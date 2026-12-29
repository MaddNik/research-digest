import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { HTMLElement, Node, NodeType, TextNode, parse } from 'node-html-parser';
import { parse as parseYaml } from 'yaml';
import { BASE } from '../../src/lib/base';
import type { Summary, SummaryDoc, SummaryGroup } from '../../src/lib/types';
import { layoutSection, plainText } from './layout';
import { glyphDefs, glyphRefs, renderTex } from './tex';

const SUMMARIES = BASE + 'summaries/';

interface RawSummary {
  slug: string;
  title: string;
  date: string;
  category?: string;
  publisher?: string;
  meta_line?: string;
  source_url?: string;
  tags?: string[];
}

/** Area of a summary, as the mockup's grpSum: first match over category plus tags. */
export function groupOf(category: string, tags: string[]): SummaryGroup {
  const c = `${category} ${tags.join(' ')}`.toLowerCase();
  if (/fhe|tfhe|gsw|bootstrap|homomorphic encryption/.test(c)) return 'FHE';
  if (/pqc|post-quantum|ml-kem|lattice|ntru/.test(c)) return 'PQC';
  if (/hardware|side-channel|fpga/.test(c)) return 'Hardware security';
  if (/crypt|aes|zk|point function/.test(c)) return 'Cryptography';
  return 'Other';
}

/** Rows of _data/summaries.yml, in file order; none when the file is absent. */
export function readSummaries(root: string): Summary[] {
  const file = join(root, '_data', 'summaries.yml');
  if (!existsSync(file)) return [];
  const rows: RawSummary[] = parseYaml(readFileSync(file, 'utf8')) ?? [];
  return rows.map((r) => {
    const tags = (r.tags ?? []).map(String);
    return {
      slug: r.slug,
      title: r.title,
      date: String(r.date),
      group: groupOf(r.category ?? '', tags),
      tags,
      sourceUrl: r.source_url ?? '',
      desc: r.meta_line || r.publisher || '',
      publisher: r.publisher ?? '',
      url: `${SUMMARIES}${r.slug}/`,
    };
  });
}

/** The published page summaries/<slug>/index.html; throws naming the slug when it is missing. */
export function summaryHtml(root: string, slug: string): string {
  const file = join(root, 'summaries', slug, 'index.html');
  if (!existsSync(file)) throw new Error(`summaries: ${slug} is listed in _data/summaries.yml but ${file} does not exist`);
  return readFileSync(file, 'utf8');
}

export interface MathStats {
  formulas: number;
  failed: number;
}

export interface ParseOptions {
  /** Repo root; enables mapping inline data: images to the identical file in summaries/<slug>/assets/. */
  root?: string;
  /** Counters, added to. */
  stats?: MathStats;
  /** Leaves the sections without the reading layout of layout.ts. */
  raw?: boolean;
  /** Keeps formulas as TeX with their delimiters, for the writer and the checker of stories. */
  tex?: boolean;
}

const sha1 = (b: Buffer) => createHash('sha1').update(b).digest('hex');

function assetIndex(root: string | undefined, slug: string): Map<string, string> {
  const dir = root ? join(root, 'summaries', slug, 'assets') : '';
  if (!dir || !existsSync(dir)) return new Map();
  return new Map(readdirSync(dir).map((f) => [sha1(readFileSync(join(dir, f))), f]));
}

/* ---------- maths: pulled out of the raw HTML before parsing ---------- */

interface Formula {
  tex: string;
  display: boolean;
  /** Source text including delimiters, kept when the TeX cannot be rendered. */
  source: string;
}

const SKIP = /^<(script|style|pre|code|textarea)\b/i;
const BLOCK_END = /^<\/(p|li|td|th|h[1-6]|section|figure|div|table|tr|ul|ol|blockquote|main|header)\s*>/i;
const DELIMS: [string, string, boolean][] = [
  ['$$', '$$', true],
  ['\\[', '\\]', true],
  ['\\(', '\\)', false],
  ['$', '$', false],
];
const TOKEN = /\uE000(\d+)\uE001/g;
// HTML element names; a < before anything else (`<a, b>`, `<BitDecomp(a)`, `sum k<n columns`) is text.
const TAGS =
  'html|head|body|meta|title|style|script|link|main|header|footer|nav|section|article|aside|div|span|p|a|b|i|u|s|em|strong|' +
  'code|pre|kbd|samp|var|sub|sup|small|mark|br|hr|wbr|img|figure|figcaption|table|thead|tbody|tfoot|tr|th|td|caption|' +
  'colgroup|col|ul|ol|li|dl|dt|dd|h[1-6]|blockquote|q|cite|abbr|time|del|ins|noscript|svg|math|details|summary|center|font';
const TAG_START = new RegExp(`^<(?:/?(?:${TAGS})(?:[\\s/>]|$)|!)`, 'i');
// Inside pre and code only inline markup counts as a tag; `[<u>]` there is notation, not underline.
const CODE_LT = /<(?!\/?(?:code|span|b|i|em|strong|a|br|sub|sup)(?:[\s/>]|$))/gi;

/** HTML entities decoded, as a text node would read them. */
const decode = (raw: string) => new TextNode(raw).text;

/** Index of `close` after `from`, honouring backslash escapes; -1 when absent or past a block end. */
function findClose(s: string, from: number, close: string): number {
  for (let i = from; i < s.length; i++) {
    if (s.startsWith(close, i)) return i;
    if (s[i] === '\\') i++;
    else if (s[i] === '<' && BLOCK_END.test(s.slice(i, i + 14))) return -1;
  }
  return -1;
}

/**
 * Replaces each formula in text (outside tags, script, style, pre, code) with a private-use token,
 * as MathJax would find it with the pages' config: $..$, \(..\), $$..$$, \[..\]; \$ is a literal dollar.
 */
function extractMaths(html: string): { html: string; formulas: Formula[] } {
  const formulas: Formula[] = [];
  let out = '';
  let i = 0;
  while (i < html.length) {
    const ch = html[i];
    if (ch === '<') {
      const skip = SKIP.exec(html.slice(i, i + 12));
      if (skip) {
        // Case-insensitive search by regex: toLowerCase() can change the length ('İ' becomes two code units).
        const closeRe = new RegExp(`</${skip[1]}`, 'gi');
        closeRe.lastIndex = i;
        const end = closeRe.exec(html)?.index ?? -1;
        const stop = end < 0 ? html.length : html.indexOf('>', end) + 1;
        const open = html.indexOf('>', i) + 1;
        const body = html.slice(open, end < 0 ? html.length : end);
        const raw = /^(script|style)$/i.test(skip[1]);
        out += html.slice(i, open) + (raw ? body : body.replace(CODE_LT, '&lt;')) + html.slice(open + body.length, stop);
        i = stop;
        continue;
      }
      if (TAG_START.test(html.slice(i, i + 40))) {
        const stop = html.indexOf('>', i) + 1 || html.length;
        out += html.slice(i, stop);
        i = stop;
        continue;
      }
      // A < that starts no tag (`<a, b>`, `<BitDecomp(a)`) is text; escape it so the parser keeps it.
      out += '&lt;';
      i++;
      continue;
    }
    if (ch === '\\' && html[i + 1] === '$') {
      out += '$';
      i += 2;
      continue;
    }
    const d = DELIMS.find(([open]) => html.startsWith(open, i));
    if (d) {
      const [open, close, display] = d;
      const end = findClose(html, i + open.length, close);
      if (end > i + open.length) {
        const source = html.slice(i, end + close.length);
        formulas.push({ tex: decode(html.slice(i + open.length, end)), display, source: decode(source) });
        out += `\uE000${formulas.length - 1}\uE001`;
        i = end + close.length;
        continue;
      }
    }
    out += ch;
    i++;
  }
  return { html: out, formulas };
}

/* ---------- sanitising ---------- */

const ALLOWED = new Set(
  'h2 h3 h4 p ul ol li table thead tbody tr th td figure figcaption img a em strong code pre blockquote sub sup'.split(' '),
);
const RENAME: Record<string, string> = { b: 'strong', i: 'em', h5: 'h4', h6: 'h4' };
const DROP = new Set(['script', 'style', 'noscript', 'template', 'svg', 'iframe', 'object', 'embed', 'form', 'button', 'input']);

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escAttr = (s: string) => esc(s).replace(/"/g, '&quot;');

function slugify(s: string): string {
  return (
    s
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60)
      .replace(/-+$/, '') || 'section'
  );
}

class Sanitiser {
  private ids = new Set<string>();
  constructor(
    private slug: string,
    private formulas: Formula[],
    private assets: Map<string, string>,
    private stats: MathStats,
    private warn: (msg: string) => void,
    private asTex: boolean,
  ) {}

  uniqueId(text: string): string {
    const base = slugify(text);
    let id = base;
    for (let n = 2; this.ids.has(id); n++) id = `${base}-${n}`;
    this.ids.add(id);
    return id;
  }

  /** Plain text of a node, maths as its TeX source. */
  plain(node: Node): string {
    return node.text.replace(TOKEN, (_, n) => this.formulas[+n].tex.trim()).replace(/\s+/g, ' ').trim();
  }

  private maths(n: number, inline: boolean): string {
    const f = this.formulas[n];
    if (this.asTex) return f.display && !inline ? `<div class="math-display">${esc(f.source)}</div>` : esc(f.source);
    this.stats.formulas++;
    const r = renderTex(f.tex, f.display);
    if (!r.ok) {
      this.stats.failed++;
      this.warn(`${f.source.slice(0, 80)}: ${r.error}`);
      return esc(f.source);
    }
    if (f.display && !inline) return `<div class="math-display"${r.minWidth ? ` data-mw="${r.minWidth}"` : ''}>${r.svg}</div>`;
    const cls = f.display ? 'math math-display' : 'math';
    return `<span class="${cls}"${r.valign ? ` data-va="${r.valign}"` : ''}>${r.svg}</span>`;
  }

  /** Text with maths tokens rendered; `blockOk` lets display maths be a div. */
  private text(raw: string, blockOk: boolean): string {
    let out = '';
    let last = 0;
    for (const m of raw.matchAll(TOKEN)) {
      out += esc(decode(raw.slice(last, m.index)));
      out += this.maths(+m[1], !blockOk);
      last = m.index! + m[0].length;
    }
    return out + esc(decode(raw.slice(last)));
  }

  private image(src: string): string {
    const data = /^data:image\/[\w+.-]+;base64,(.*)$/s.exec(src);
    if (data) {
      const file = this.assets.get(sha1(Buffer.from(data[1], 'base64')));
      return file ? `${SUMMARIES}${this.slug}/assets/${file}` : src;
    }
    if (/^(?:[a-z]+:|\/|#)/i.test(src)) return src;
    return `${SUMMARIES}${this.slug}/${src.replace(/^\.\//, '')}`;
  }

  private attrs(tag: string, el: HTMLElement): string {
    const a = el.attributes;
    const out: [string, string][] = [];
    if (tag === 'a' && a.href) {
      out.push(['href', a.href]);
      if (/^https?:\/\//i.test(a.href)) out.push(['rel', 'noopener'], ['target', '_blank']);
    } else if (tag === 'img') {
      if (a.src) out.push(['src', this.image(a.src)]);
      out.push(['alt', a.alt ?? '']);
    } else if (tag === 'td' || tag === 'th') {
      for (const k of ['colspan', 'rowspan']) if (a[k]) out.push([k, a[k]]);
    } else if (tag === 'h3' || tag === 'h4') {
      out.push(['id', this.uniqueId(this.plain(el))]);
    }
    return out.map(([k, v]) => ` ${k}="${escAttr(v)}"`).join('');
  }

  /** Serialises a node list, with `blockOk` saying whether a div may appear here. */
  list(kids: Node[], blockOk: boolean): string {
    return kids.map((k) => this.node(k, blockOk)).join('');
  }

  node(node: Node, blockOk: boolean): string {
    if (node.nodeType === NodeType.TEXT_NODE) return this.text((node as TextNode).rawText, blockOk);
    if (!(node instanceof HTMLElement)) return '';
    const raw = (node.rawTagName ?? '').toLowerCase();
    if (DROP.has(raw)) return '';
    if (raw === 'br') return ' ';
    const tag = RENAME[raw] ?? raw;
    if (tag === 'p') return this.paragraph(node);
    if (!ALLOWED.has(tag)) return this.list(node.childNodes, blockOk);
    if (tag === 'img') return `<img${this.attrs(tag, node)}>`;
    const inner = this.list(node.childNodes, ['li', 'td', 'th', 'blockquote', 'figure'].includes(tag));
    return `<${tag}${this.attrs(tag, node)}>${inner}</${tag}>`;
  }

  /** A paragraph, split around display maths that sits directly in it. */
  private paragraph(p: HTMLElement): string {
    let out = '';
    let buf = '';
    const flush = () => {
      if (buf.replace(/<[^>]*>/g, '').trim() || /<(img|svg)\b/.test(buf)) out += `<p>${buf}</p>`;
      buf = '';
    };
    for (const k of p.childNodes) {
      if (k.nodeType !== NodeType.TEXT_NODE) {
        buf += this.node(k, false);
        continue;
      }
      const raw = (k as TextNode).rawText;
      let last = 0;
      for (const m of raw.matchAll(TOKEN)) {
        if (!this.formulas[+m[1]].display) continue;
        buf += this.text(raw.slice(last, m.index), false);
        const block = this.maths(+m[1], false);
        if (block.startsWith('<div')) {
          flush();
          out += block;
        } else buf += block;
        last = m.index! + m[0].length;
      }
      buf += this.text(raw.slice(last), false);
    }
    flush();
    return out;
  }
}

/** Sections of the `.doc` element, split at h2; content before the first h2 becomes "Overview" when it has text. */
export function parseSummary(html: string, slug: string, opts: ParseOptions = {}): SummaryDoc {
  const { html: marked, formulas } = extractMaths(html);
  const root = parse(marked, { comment: false, blockTextElements: { script: true, style: true, noscript: true } });
  const doc = root.querySelector('.doc');
  if (!doc) throw new Error(`summaries: ${slug} has no .doc element`);
  const stats = opts.stats ?? { formulas: 0, failed: 0 };
  let warned = false;
  const warn = (msg: string) => {
    if (!warned) console.warn(`summaries: warning: ${slug}: maths kept as TeX: ${msg}`);
    warned = true;
  };
  const s = new Sanitiser(slug, formulas, assetIndex(opts.root, slug), stats, warn, opts.tex ?? false);

  const header = doc.querySelector('header');
  const h1 = doc.querySelector('h1');
  const metaEl = doc.querySelector('.meta');
  const title = h1 ? s.plain(h1) : slug;
  let meta = '';
  if (metaEl) {
    for (const a of metaEl.querySelectorAll('a')) a.remove();
    meta = s.plain(metaEl).replace(/\s*·\s*$/, '');
  }
  header?.remove();
  if (!header) h1?.remove();

  // Flatten wrappers (section, div) that hold h2s so the h2s become siblings.
  const blocks: Node[] = [];
  const flatten = (n: Node) => {
    for (const k of n.childNodes) {
      if (k instanceof HTMLElement && k.rawTagName?.toLowerCase() !== 'h2' && k.querySelector('h2')) flatten(k);
      else blocks.push(k);
    }
  };
  flatten(doc);

  const groups: { h2?: HTMLElement; nodes: Node[] }[] = [{ nodes: [] }];
  for (const b of blocks) {
    if (b instanceof HTMLElement && b.rawTagName?.toLowerCase() === 'h2') groups.push({ h2: b, nodes: [] });
    else groups.at(-1)!.nodes.push(b);
  }

  const shortName = /^([^:]{2,24}):/.exec(title)?.[1] ?? '';
  const sections: SummaryDoc['sections'] = [];
  for (const g of groups) {
    if (!g.h2 && !g.nodes.some((n) => n.text.trim())) continue;
    const id = s.uniqueId(g.h2 ? s.plain(g.h2) : 'Overview');
    const heading = g.h2 ? s.list(g.h2.childNodes, false).trim() : 'Overview';
    const body = s.list(g.nodes, true).trim();
    sections.push({ id, heading, html: opts.raw ? body : layoutSection(body, shortName), words: plainText(body).split(/\s+/).filter(Boolean).length });
  }

  const all = sections.map((x) => x.html).join('');
  const count = (re: RegExp) => (all.match(re) ?? []).length;
  return {
    slug,
    title,
    meta,
    sections,
    mathDefs: glyphDefs(glyphRefs(all)),
    counts: { tables: count(/<table\b/g), figures: count(/<figure\b/g), sections: sections.length },
    story: null,
  };
}
