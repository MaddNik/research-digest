import { liteAdaptor } from 'mathjax-full/js/adaptors/liteAdaptor.js';
import { RegisterHTMLHandler } from 'mathjax-full/js/handlers/html.js';
import { AllPackages } from 'mathjax-full/js/input/tex/AllPackages.js';
import { TeX } from 'mathjax-full/js/input/tex.js';
import { mathjax } from 'mathjax-full/js/mathjax.js';
import { SVG } from 'mathjax-full/js/output/svg.js';

export type TexResult = { ok: true; svg: string; valign?: string; minWidth?: string } | { ok: false; error: string };

const adaptor = liteAdaptor();
RegisterHTMLHandler(adaptor);
// The pages load tex-mml-chtml with autoload, so every package is in reach; noundefined and noerrors
// would hide errors, so they stay out and an error throws instead of rendering a red error node.
const tex = new TeX({
  packages: AllPackages.filter((p) => p !== 'noundefined' && p !== 'noerrors'),
  tags: 'none',
  // stmaryrd brackets used by two summaries; MathJax 3 has no stmaryrd package.
  macros: { llbracket: '\\mathopen{[\\![}', rrbracket: '\\mathclose{]\\!]}' },
  formatError: (_jax: unknown, err: Error) => {
    throw err;
  },
});
// Global font cache: each formula refers to glyphs by id (`#MJX-TEX-I-1D465`, fixed per variant and
// character) instead of repeating the path, which is about 80 percent of the output. MathJax may reset
// its own cache, so the paths each formula uses are copied into `glyphs` right after it is converted.
const svgJax = new SVG({ fontCache: 'global' });
const fontCache = (svgJax as unknown as { fontCache: { cache: Map<string, string> } }).fontCache;
const glyphs = new Map<string, string>();
const doc = mathjax.document('', { InputJax: tex, OutputJax: svgJax });
const cache = new Map<string, TexResult>();

/** TeX to a standalone SVG string; the svg's vertical-align and min-width (numbered equations) are returned apart, not as a style attribute. */
export function renderTex(source: string, display: boolean): TexResult {
  const key = `${display ? 'D' : 'I'}${source}`;
  let r = cache.get(key);
  if (r) return r;
  try {
    const node = doc.convert(source, { display });
    const svg = adaptor.innerHTML(node);
    const style = /^<svg style="([^"]*)"/.exec(svg)?.[1] ?? '';
    const valign = /vertical-align:\s*([-\d.]+ex)/.exec(style)?.[1];
    const minWidth = /min-width:\s*([\d.]+ex)/.exec(style)?.[1];
    for (const id of glyphRefs(svg)) glyphs.set(id, fontCache.cache.get(id)!);
    r = {
      ok: true,
      svg: svg.replace(/ style="[^"]*"/g, '').replace(/ data-(?:mml-node|c|mjx-texclass)="[^"]*"/g, ''),
      valign,
      minWidth,
    };
  } catch (e) {
    r = { ok: false, error: String((e as { message?: unknown })?.message ?? e) };
  }
  cache.set(key, r);
  return r;
}

/** Glyph ids an HTML string refers to with `xlink:href="#MJX-..."`. */
export function glyphRefs(html: string): Set<string> {
  return new Set([...html.matchAll(/xlink:href="#(MJX-[^"]+)"/g)].map((m) => m[1]));
}

/** A hidden svg holding the paths of the given glyph ids, for a page that shows formulas from renderTex. */
export function glyphDefs(ids: Iterable<string>): string {
  const paths = [...ids].sort().map((id) => `<path id="${id}" d="${glyphs.get(id) ?? ''}"></path>`);
  return paths.length ? `<svg class="math-defs" width="0" height="0" aria-hidden="true"><defs>${paths.join('')}</defs></svg>` : '';
}
