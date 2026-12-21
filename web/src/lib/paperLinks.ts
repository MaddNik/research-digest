/**
 * Paper source ids, the SOURCE fact of the paper panel, the deep summary request link and the
 * summary lookup. The request link and the arXiv id rule are ported from the old site's
 * `_includes/summary-request-js.html`; the ePrint id rule is new (the old code matched arXiv only).
 */
import type { Summary } from './types';

export const SUMMARY_REPO = 'MaddNik/research-digest';

/** Bare arXiv id of an arXiv URL variant (`abs/2606.15093`, `pdf/2606.15093v2`), else ''. */
export function arxivId(u: string | undefined | null): string {
  if (!u) return '';
  const s = String(u);
  const m = s.match(/arxiv\.org\/(?:abs|pdf)\/(\d{4}\.\d{4,5})/i) ?? s.match(/(\d{4}\.\d{4,5})/);
  return m ? m[1] : '';
}

/** IACR ePrint id `YYYY/N` of an ePrint URL (`eprint.iacr.org/2026/2195`, `.pdf` too), else ''. */
export function eprintId(u: string | undefined | null): string {
  const m = String(u ?? '').match(/eprint\.iacr\.org\/(\d{4})\/(\d+)/i);
  return m ? m[1] + '/' + m[2] : '';
}

/** SOURCE fact: `arXiv <id>`, `IACR ePrint <YYYY/N>`, else the link's host. */
export function sourceFact(link: string): string {
  if (/arxiv/i.test(link)) {
    const id = arxivId(link);
    if (id) return 'arXiv ' + id;
  }
  const ep = eprintId(link);
  if (ep) return 'IACR ePrint ' + ep;
  return link.replace(/^https?:\/\//, '').split('/')[0];
}

/** Match key of a source URL: `arxiv:<id>` or `eprint:<YYYY/N>`, '' when it has neither. */
function sourceKey(u: string): string {
  const ep = eprintId(u);
  if (ep) return 'eprint:' + ep;
  const ax = arxivId(u);
  return ax ? 'arxiv:' + ax : '';
}

/** The deep summary whose `sourceUrl` names the same arXiv or ePrint paper as `link`, else null. */
export function findSummary(link: string, sums: Summary[]): Summary | null {
  const key = sourceKey(link);
  if (!key) return null;
  return sums.find((s) => sourceKey(s.sourceUrl) === key) ?? null;
}

/** Prefilled GitHub issue for a summary request, as `issueUrl` in summary-request-js.html. */
export function summaryRequestUrl(title: string, link: string, cat: string): string {
  const base = 'https://github.com/' + SUMMARY_REPO + '/issues/new';
  const q =
    '?labels=' + encodeURIComponent('summary-request') +
    '&template=' + encodeURIComponent('summary-request.yml') +
    '&title=' + encodeURIComponent('Deep summary request: ' + (title || link || '')) +
    '&source-url=' + encodeURIComponent(link || '') +
    '&paper-title=' + encodeURIComponent(title || '') +
    '&category=' + encodeURIComponent(cat || 'Other');
  return base + q;
}
