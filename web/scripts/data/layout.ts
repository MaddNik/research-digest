/**
 * Reading layout of a deep summary section: bold labels become sub-headings, "(1) ... (2) ... (3)" becomes a list, and
 * tables get their number columns and the paper's own row marked. The words stay; only list numbers and the "and" or
 * "or" before an item go. Input is the sanitised HTML of parseSummary, where paragraphs never nest.
 */

const decode = (s: string) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');

/** Text of sanitised HTML, each formula as one letter M. */
export const plainText = (html: string): string =>
  decode(html.replace(/<svg[\s\S]*?<\/svg>/g, 'M').replace(/<\/(?:p|li|h\d|td|th|tr|pre|div|figure)>/g, ' ').replace(/<[^>]+>/g, ''));

const MAX_LABEL = 120;

function label(inner: string, level: number): string | null {
  const m = /^\s*<strong>((?:(?!<\/?strong>)[\s\S])+)<\/strong>([\s\S]*)$/.exec(inner);
  if (!m) return null;
  const inside = /^([\s\S]*?)\s*[.:]\s*$/.exec(m[1]);
  const outside = inside ? null : /^\s*[.:]([\s\S]*)$/.exec(m[2]);
  if (!inside && !outside) return null;
  const head = (inside ? inside[1] : m[1]).trim();
  const rest = (outside ? outside[1] : m[2]).trim();
  if (!head || plainText(head).length > MAX_LABEL || /^\p{Ll}/u.test(plainText(rest))) return null;
  return `<h${level}>${head}</h${level}>${rest ? paragraph(rest) : ''}`;
}

const balanced = (html: string) => {
  let depth = 0;
  for (const m of html.matchAll(/<(\/?)[a-z][^>]*>/gi)) {
    depth += m[1] ? -1 : 1;
    if (depth < 0) return false;
  }
  return depth === 0;
};
/** Index just after the first sentence end that more text follows; -1 when the text is one sentence. */
function sentenceEnd(html: string): number {
  for (const m of html.matchAll(/\.\s+(?=(?:<[^>]+>)*[A-Z])/g)) {
    const before = html.slice(0, m.index);
    if (balanced(before) && !/\b(?:e\.g|i\.e|vs|al|Fig|Figs|Sec|Eq|Eqs|Alg|Tab|cf|resp|approx)$/.test(before)) return m.index + 1;
  }
  return -1;
}
const upperFirst = (html: string) => html.replace(/^\p{Ll}/u, (c) => c.toUpperCase());

function list(inner: string): string | null {
  const parts = inner.split(/\((\d{1,2})\)\s*/);
  const numbers = parts.filter((_, i) => i % 2 === 1).map(Number);
  if (numbers.length < 3 || numbers.some((n, i) => n !== i + 1)) return null;
  const intro = parts[0].trim();
  if (intro && !/[.:]$/.test(plainText(intro).trim())) return null;
  const items = parts.filter((_, i) => i && i % 2 === 0).map((s) => s.trim());
  const last = items.pop()!;
  if (!items.every((s) => /[;,.]\s*(?:and|or)?$/.test(s) && plainText(s).length > 3) || ![intro, ...items, last].every(balanced)) return null;
  const cut = items.some((s) => sentenceEnd(s) > 0) ? -1 : sentenceEnd(last);
  const end = cut < 0 ? last : last.slice(0, cut);
  const sentences = items.every((s) => s.endsWith('.'));
  const shown = [...items.map((s) => s.replace(/\s*(?:and|or)$/, '').replace(/[;,]$/, '')), sentences ? end : end.replace(/\.$/, '')];
  return `${intro ? `<p>${intro}</p>` : ''}<ol>${shown.map((s) => `<li>${upperFirst(s)}</li>`).join('')}</ol>${cut < 0 ? '' : `<p>${last.slice(cut).trim()}</p>`}`;
}

const paragraph = (inner: string) => list(inner) ?? `<p>${inner}</p>`;

const NUMBER = /^[~≈<>≤≥+−-]?\s*\d[\d.,]*\s*(?:%|×|x|[a-zµμ]{1,3}(?:\/s)?)?$/i;

function table(html: string, shortName: string): string {
  if (/\s(?:col|row)span=/.test(html)) return html;
  const rows = [...html.matchAll(/<tr>([\s\S]*?)<\/tr>/g)].map((r) => [...r[1].matchAll(/<t[hd]>([\s\S]*?)<\/t[hd]>/g)].map((c) => plainText(c[1]).trim()));
  const body = rows.filter((_, i) => i > 0);
  const isNumber = rows[0]?.map((_, c) => c > 0 && body.some((r) => NUMBER.test(r[c] ?? '')) && body.every((r) => NUMBER.test(r[c] ?? '') || /^(?:M|N\/A|[-–—]?)$/.test(r[c] ?? ''))) ?? [];
  const name = shortName.toLowerCase();
  const own = body.map((r) => (name && r[0]?.toLowerCase().startsWith(name)) || /\b(?:this work|ours|proposed)\b/i.test(r[0] ?? ''));
  const mark = own.filter(Boolean).length <= body.length / 2;
  let i = -1;
  return html.replace(/<tr>([\s\S]*?)<\/tr>/g, (_, cells: string) => {
    i++;
    let c = -1;
    const out = cells.replace(/<(t[hd])>/g, (_m, tag: string) => `<${tag}${isNumber[++c] ? ' class="num"' : ''}>`);
    return `<tr${mark && i > 0 && own[i - 1] ? ' class="own"' : ''}>${out}</tr>`;
  });
}

/** `shortName` is the paper's own name in its tables ("PHAT"), or ''. */
export function layoutSection(html: string, shortName: string): string {
  const level = /<h3\b/.test(html) ? 4 : 3;
  return html
    .replace(/(<li>[\s\S]*?<\/li>|<blockquote>[\s\S]*?<\/blockquote>)|<p>([\s\S]*?)<\/p>/g, (all, kept: string | undefined, inner: string) => kept ?? label(inner, level) ?? list(inner) ?? all)
    .replace(/<table>[\s\S]*?<\/table>/g, (t) => table(t, shortName));
}
