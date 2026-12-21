/**
 * Deep summary reader: `/summaries/<slug>/` loads `data/summaries/<slug>.json` (a SummaryDoc written by build-data)
 * and shows it in the site design: header, IN THIS SUMMARY counts, a contents list that follows the scroll, and the
 * summary's own sections, tables and figures. Section HTML was sanitised at build time; `prepareHtml` also drops
 * unsafe link and image targets here, applies the maths alignment and wraps tables in their own scroll box.
 */
import { useEffect, useMemo, useState } from 'preact/hooks';
import { Icon } from '../components/Icon';
import { PageHeader } from '../components/PageHeader';
import { BTN } from '../components/PaperPanel';
import type { SideRow } from '../components/SidePanel';
import { PAGE_ACCENT } from '../lib/tokens';
import type { Summary, SummaryDoc } from '../lib/types';
import { href, onLinkClick } from '../routes';
import { dayYear, type PageProps } from './common';
import '../styles/reader.css';

const URL_ATTRS = new Set(['href', 'src', 'xlink:href']);
const SAFE_SCHEMES = new Set(['http', 'https', 'mailto']);
/** Inline formulas wider than this (in ex) do not fit a 390 px phone column and get their own scroll box. */
const WIDE_EX = 40;

/** True for http, https and mailto URLs, relative paths and `#` fragments; control characters and spaces are ignored, as browsers do. */
export function safeUrl(value: string): boolean {
  const v = value.replace(/[\u0000-\u0020\u007f]/g, '').toLowerCase();
  const scheme = /^([a-z][a-z0-9+.-]*):/.exec(v);
  return !scheme || SAFE_SCHEMES.has(scheme[1]);
}

/**
 * Build-time sanitised HTML made ready for the page: href, src and xlink:href with other schemes removed,
 * `vertical-align` from each maths wrapper's `data-va`, `math-wide` on inline formulas wider than WIDE_EX,
 * and every table inside a `.rd-table` scroll box.
 */
export function prepareHtml(html: string): string {
  const t = document.createElement('template');
  t.innerHTML = html;
  for (const el of t.content.querySelectorAll('*')) {
    for (const a of [...el.attributes]) if (URL_ATTRS.has(a.name) && !safeUrl(a.value)) el.removeAttributeNode(a);
  }
  for (const el of t.content.querySelectorAll<HTMLElement>('[data-va]')) el.style.verticalAlign = el.dataset.va!;
  for (const el of t.content.querySelectorAll('span.math:not(.math-display)')) {
    const w = parseFloat(el.querySelector('svg')?.getAttribute('width') ?? '');
    if (w > WIDE_EX) el.classList.add('math-wide');
  }
  for (const table of t.content.querySelectorAll('table')) {
    if (table.parentElement?.classList.contains('rd-table')) continue;
    const box = document.createElement('div');
    box.className = 'rd-table';
    table.replaceWith(box);
    box.append(table);
  }
  return t.innerHTML;
}

/** Header kicker: "DEEP SUMMARY / <publisher and arXiv id> / <date>". */
export function readerKicker(s: Summary): string {
  const arxiv = /arxiv\.org\/(?:abs|pdf)\/([\w.-]+?)(?:v\d+)?(?:\.pdf)?\/?$/i.exec(s.sourceUrl)?.[1];
  const source = [s.publisher, arxiv].filter(Boolean).join(' ');
  return ['DEEP SUMMARY', source, dayYear(s.date)].filter(Boolean).join(' / ').toUpperCase();
}

/** Title split for the two-tone h1: up to and including the first colon, else the first word, in the accent. */
export function splitTitle(title: string): [string, string] {
  const i = title.indexOf(':');
  if (i > 0) return [title.slice(0, i + 1), title.slice(i + 1)];
  const w = title.indexOf(' ');
  return w > 0 ? [title.slice(0, w), title.slice(w)] : [title, ''];
}

const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);

function countRows(c: SummaryDoc['counts'], color: string): SideRow[] {
  return [
    { big: c.sections, unit: plural(c.sections, 'SECTION', 'SECTIONS'), color, main: 'Contents', sub: 'one link per section' },
    { big: c.tables, unit: plural(c.tables, 'TABLE', 'TABLES'), color, main: 'From the paper', sub: 'restyled, values as written' },
    { big: c.figures, unit: plural(c.figures, 'FIGURE', 'FIGURES'), color, main: 'From the paper', sub: "the paper's own images" },
  ];
}

type Load = { doc: SummaryDoc; error?: undefined } | { doc?: undefined; error: string } | { doc?: undefined; error?: undefined };

/** The summary document of `slug`; refetched when the slug changes, a stale answer is ignored. */
function useSummaryDoc(slug: string, known: boolean): Load {
  const [state, setState] = useState<Load>({});
  useEffect(() => {
    if (!known) return;
    let live = true;
    setState({});
    fetch(`${import.meta.env.BASE_URL}data/summaries/${encodeURIComponent(slug)}.json`)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json() as Promise<SummaryDoc>;
      })
      .then(
        (doc) => live && setState({ doc }),
        (e: unknown) => live && setState({ error: e instanceof Error ? e.message : String(e) }),
      );
    return () => {
      live = false;
    };
  }, [slug, known]);
  return state;
}

/**
 * Id of the current section, from an IntersectionObserver over the section headings with a band over the top 30 %
 * of the viewport: the first heading in the band, else (reading a section body, or scrolling up out of a heading)
 * the last heading above the band, else the first section. Stays on the first section without an observer.
 */
function useCurrentSection(ids: string[]): string {
  const [current, setCurrent] = useState(ids[0] ?? '');
  useEffect(() => {
    setCurrent(ids[0] ?? '');
    if (!ids.length || typeof IntersectionObserver === 'undefined') return;
    const visible = new Set<string>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) visible.add(e.target.id);
          else visible.delete(e.target.id);
        }
        const first = ids.find((id) => visible.has(id));
        if (first) return setCurrent(first);
        const above = ids.filter((id) => (document.getElementById(id)?.getBoundingClientRect().top ?? 1) < 0);
        setCurrent(above.at(-1) ?? ids[0]);
      },
      { rootMargin: '0px 0px -70% 0px' },
    );
    for (const id of ids) {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    }
    return () => io.disconnect();
  }, [ids]);
  return current;
}

function Body({ doc, sum, accent }: { doc: SummaryDoc; sum: Summary; accent: string }) {
  const sections = useMemo(() => doc.sections.map((s) => ({ id: s.id, heading: prepareHtml(s.heading), html: prepareHtml(s.html) })), [doc]);
  const ids = useMemo(() => doc.sections.map((s) => s.id), [doc]);
  const current = useCurrentSection(ids);
  const [tocOpen, setTocOpen] = useState(false);

  // A direct load with #<id> arrives before the sections exist; scroll once they do, and again once the fonts
  // have loaded, since late font layout moves the heading.
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (!id) return;
    const go = () => document.getElementById(id)?.scrollIntoView?.();
    go();
    let live = true;
    document.fonts?.ready.then(() => live && go());
    return () => {
      live = false;
    };
  }, [doc]);

  return (
    <div class="rd-wrap">
      <nav class="rd-toc" aria-label="Contents">
        <button type="button" class="rd-toc-toggle rt-o" aria-expanded={tocOpen} aria-controls="rd-toc-list" onClick={() => setTocOpen(!tocOpen)}>
          <Icon name={tocOpen ? 'keyboard_arrow_up' : 'keyboard_arrow_down'} size={18} />
          {'Contents, ' + sections.length + ' ' + plural(sections.length, 'section', 'sections')}
        </button>
        <div class="rd-toc-label">CONTENTS</div>
        <div id="rd-toc-list" class={'rd-toc-list' + (tocOpen ? ' open' : '')}>
          {sections.map((s) => (
            <a
              key={s.id}
              href={'#' + s.id}
              onClick={() => setTocOpen(false)}
              aria-current={s.id === current ? 'location' : undefined}
              style={s.id === current ? { color: accent } : undefined}
              dangerouslySetInnerHTML={{ __html: s.heading }}
            />
          ))}
        </div>
      </nav>
      <article class="rd-body">
        {doc.mathDefs && <div class="rd-defs" aria-hidden="true" dangerouslySetInnerHTML={{ __html: doc.mathDefs }} />}
        {sections.map((s) => (
          <section key={s.id}>
            <h2 id={s.id} dangerouslySetInnerHTML={{ __html: s.heading }} />
            <div dangerouslySetInnerHTML={{ __html: s.html }} />
          </section>
        ))}
        <div class="rd-actions">
          {sum.sourceUrl && safeUrl(sum.sourceUrl) && (
            <a href={sum.sourceUrl} target="_blank" rel="noopener" style={{ ...BTN, border: 0, background: accent, color: '#0E0F11', fontWeight: 500 }}>
              <Icon name="open_in_new" size={18} />
              Open paper
            </a>
          )}
          <a class="rt-o" href={href('/summaries/')} onClick={onLinkClick} style={BTN}>
            <Icon name="chevron_left" size={18} />
            Back to deep summaries
          </a>
        </div>
      </article>
    </div>
  );
}

export function Reader({ data, params }: PageProps) {
  const accent = PAGE_ACCENT.sum;
  const slug = params?.slug ?? '';
  const sum = data.sums.find((s) => s.slug === slug);
  const load = useSummaryDoc(slug, !!sum);

  if (!sum) {
    return (
      <>
        <PageHeader kicker="DEEP SUMMARY / NOT FOUND" h1a="Summary" h1b=" not found" lede="" side={[]} sideLabel="" accent={accent} />
        <p class="rt-lede">
          There is no deep summary at this address.{' '}
          <a href={href('/summaries/')} onClick={onLinkClick}>
            All deep summaries
          </a>
          .
        </p>
      </>
    );
  }

  const [h1a, h1b] = splitTitle(sum.title);
  return (
    <>
      <PageHeader
        kicker={readerKicker(sum)}
        h1a={h1a}
        h1b={h1b}
        lede={load.doc ? load.doc.meta : sum.desc}
        sideLabel="IN THIS SUMMARY"
        side={load.doc ? countRows(load.doc.counts, accent) : []}
        accent={accent}
      />
      {load.doc ? (
        <Body doc={load.doc} sum={sum} accent={accent} />
      ) : (
        <p class="rt-lede" role={load.error ? 'alert' : 'status'}>
          {load.error ? 'This summary could not be loaded (' + load.error + '). Reload the page to try again.' : 'Loading the summary.'}
        </p>
      )}
    </>
  );
}
