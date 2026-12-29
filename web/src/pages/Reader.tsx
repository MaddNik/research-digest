/**
 * Deep summary reader: `/summaries/<slug>/` loads `data/summaries/<slug>.json` (a SummaryDoc written by build-data).
 * With a story: the result in one sentence, a briefing, then chapters with a picture each and the matching sections of
 * the full text right under them. Without one: the full text alone. Section HTML was sanitised at build time;
 * `prepareHtml` also drops unsafe link and image targets here.
 */
import type { ComponentChildren } from 'preact';
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { rtItem } from '../components/EntryRow';
import { Icon } from '../components/Icon';
import { PageHeader } from '../components/PageHeader';
import { BTN } from '../components/PaperPanel';
import { BarChart, Picture } from '../components/Pictures';
import { useLists } from '../lib/bookmarks';
import { sumEntry } from '../lib/entries';
import { onPaper } from '../lib/figureTone';
import { PAGE_ACCENT } from '../lib/tokens';
import type { Story, Summary, SummaryDoc } from '../lib/types';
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
 * `vertical-align` from each maths wrapper's `data-va`, the minimum width of a numbered equation from `data-mw`,
 * `math-wide` on inline formulas wider than WIDE_EX, and every table inside a `.rd-table` scroll box.
 */
export function prepareHtml(html: string): string {
  const t = document.createElement('template');
  t.innerHTML = html;
  for (const el of t.content.querySelectorAll('*')) {
    for (const a of [...el.attributes]) if (URL_ATTRS.has(a.name) && !safeUrl(a.value)) el.removeAttributeNode(a);
  }
  for (const el of t.content.querySelectorAll<HTMLElement>('[data-va]')) el.style.verticalAlign = el.dataset.va!;
  for (const el of t.content.querySelectorAll<HTMLElement>('[data-mw]')) el.querySelector('svg')?.style.setProperty('min-width', el.dataset.mw!);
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

const WORDS_A_MINUTE = 230;
const minutes = (words: number) => Math.max(1, Math.round(words / WORDS_A_MINUTE));
const wordCount = (texts: string[]) => texts.join(' ').split(/\s+/).filter(Boolean).length;
const sum = (n: number[]) => n.reduce((a, b) => a + b, 0);

interface Section {
  id: string;
  /** Heading without its "Background:" or "Results:", which the chapter now says. */
  heading: string;
  html: string;
  words: number;
}

const shortHeading = (html: string) => html.replace(/^(?:Background|Results):\s*(\S)/, (_, c: string) => c.toUpperCase());

/** Marks each figure under `root` as ink on paper or not, once its picture is there; reader.css inverts the former. */
function markFigures(root: HTMLElement) {
  for (const img of root.querySelectorAll<HTMLImageElement>('figure img')) {
    const mark = () => img.closest('figure')!.classList.add(onPaper(img) ? 'paper' : 'plain');
    if (img.complete) mark();
    else {
      img.addEventListener('load', mark, { once: true });
      img.addEventListener('error', mark, { once: true });
    }
  }
}

/** Sections of the stored summary: name on the left, text on the right. */
function FullText({ sections }: { sections: Section[] }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => markFigures(root.current!), [sections]);
  return (
    <div ref={root}>
      {sections.map((s) => (
        <section class="rd-section" key={s.id}>
          <h3 id={s.id} dangerouslySetInnerHTML={{ __html: s.heading }} />
          <div class="rd-text" dangerouslySetInnerHTML={{ __html: s.html }} />
        </section>
      ))}
    </div>
  );
}

/** Opens the chapter that holds the element with this id, when it is closed, and scrolls to it. */
function goTo(id: string) {
  const el = id && document.getElementById(id);
  if (!el) return;
  const fold = el.closest('details');
  if (fold) fold.open = true;
  el.scrollIntoView?.();
}

const Actions = ({ sum: s, accent }: { sum: Summary; accent: string }) => {
  const [lists, toggle] = useLists();
  const item = rtItem(sumEntry(s));
  const saved = !!lists.saved[item.id];
  return (
    <div class="rd-actions">
      {s.sourceUrl && safeUrl(s.sourceUrl) && (
        <a href={s.sourceUrl} target="_blank" rel="noopener" style={{ ...BTN, border: 0, background: accent, color: '#0E0F11', fontWeight: 500 }}>
          <Icon name="open_in_new" size={18} />
          Open paper
        </a>
      )}
      <button type="button" class="rt-o" aria-pressed={saved} onClick={() => toggle('saved', item)} style={BTN}>
        <Icon name={saved ? 'bookmark_fill' : 'bookmark'} size={18} />
        {saved ? 'Bookmarked' : 'Bookmark'}
      </button>
    </div>
  );
};

interface ChapterProps {
  chapter: Story['chapters'][number];
  sections: Section[];
  open: boolean;
  onOpen: (open: boolean) => void;
}

/** One chapter with its picture, and under it a row that opens its sections of the full text right there. */
function Chapter({ chapter: c, sections, open, onOpen }: ChapterProps) {
  const clicked = useRef(false);
  return (
    <article class={'rd-chapter' + (c.picture ? '' : ' rd-plain')}>
      <header>
        <div class="rt-kicker">{c.label.toUpperCase()}</div>
        <h2>{c.heading}</h2>
        {c.picture && <p>{c.text}</p>}
      </header>
      {c.picture ? <Picture picture={c.picture} /> : <p>{c.text}</p>}
      <details
        open={open}
        onToggle={(e) => {
          const d = e.currentTarget;
          onOpen(d.open);
          // Closed from the row while it was held at the top: bring the reader back to this chapter.
          if (!d.open && clicked.current && d.getBoundingClientRect().top < 60) d.scrollIntoView?.({ block: 'center' });
          clicked.current = false;
        }}
      >
        <summary onClick={() => (clicked.current = true)}>
          <span class="rd-fold">Full text, {sections.length === 1 ? '1 section' : sections.length + ' sections'}</span>
          <span class="rd-min">{minutes(sum(sections.map((s) => s.words)))} min</span>
          <Icon name="keyboard_arrow_down" size={20} />
          <span class="rd-names">
            {sections.map((s, i) => (
              <span key={s.id}>
                {i > 0 && '; '}
                <span dangerouslySetInnerHTML={{ __html: s.heading }} />
              </span>
            ))}
          </span>
        </summary>
        <FullText sections={sections} />
      </details>
    </article>
  );
}

function StoryPage({ story, sections, head }: { story: Story; sections: Section[]; head: ComponentChildren }) {
  const [open, setOpen] = useState<boolean[]>(() => story.chapters.map(() => false));
  const all = open.every(Boolean);
  const under = useMemo(() => story.chapters.map((c) => c.sections.map((i) => sections[i])), [story, sections]);
  const briefing = wordCount([story.result, ...story.figures.flatMap((f) => [f.value, f.label]), ...story.care]);
  const spoken = wordCount(story.chapters.flatMap((c) => [c.heading, c.text, c.picture?.caption ?? '']));
  const jump = (id: string) => (e: Event) => {
    e.preventDefault();
    if (id) document.getElementById(id)?.scrollIntoView?.();
    else window.scrollTo(0, 0);
  };
  return (
    <>
      <header class="rd-head">
        {head}
      </header>
      <nav class="rd-way" aria-label="On this page">
        <a href="#top" onClick={jump('')}>
          Briefing<span>{minutes(briefing)} min</span>
        </a>
        <a href="#story" onClick={jump('story')}>
          Story<span>{minutes(spoken)} min</span>
        </a>
        <button type="button" aria-pressed={all} onClick={() => setOpen(open.map(() => !all))}>
          <Icon name={all ? 'unfold_less' : 'unfold_more'} size={20} />
          <b>
            {all ? 'Close all' : 'Open all'}
            <i> full text</i>
          </b>
          <span>{minutes(sum(sections.map((s) => s.words)))} min</span>
        </button>
      </nav>
      {story.figures.length > 0 && (
        <dl class="rd-figures">
          {story.figures.map((f) => (
            <div key={f.label}>
              <dt>{f.value}</dt>
              <dd>{f.label}</dd>
            </div>
          ))}
        </dl>
      )}
      {(story.chart || story.care.length > 0) && (
        <div class="rd-brief">
          {story.chart && (
            <section>
              <h2>{story.chart.title}</h2>
              <BarChart series={story.chart.series} rows={story.chart.rows} />
            </section>
          )}
          {story.care.length > 0 && (
            <section>
              <h2>Read with care</h2>
              <div class="rd-care">
                {story.care.map((c) => (
                  <p key={c}>{c}</p>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
      <div class="rd-story" id="story">
        {story.chapters.map((c, i) => (
          <Chapter key={c.heading} chapter={c} sections={under[i]} open={open[i]} onOpen={(o) => setOpen((now) => (now[i] === o ? now : now.map((v, k) => (k === i ? o : v))))} />
        ))}
      </div>
    </>
  );
}

function Body({ doc, sum: s, accent }: { doc: SummaryDoc; sum: Summary; accent: string }) {
  const sections = useMemo(() => doc.sections.map((x) => ({ id: x.id, heading: shortHeading(prepareHtml(x.heading)), html: prepareHtml(x.html), words: x.words })), [doc]);

  // A link with #<id> arrives before the sections exist; go there once they do, and again once the fonts have
  // loaded, since late font layout moves the heading. Links inside the summary change the hash later.
  useEffect(() => {
    const go = () => goTo(decodeURIComponent(window.location.hash.slice(1)));
    go();
    let live = true;
    document.fonts?.ready.then(() => live && window.location.hash && go());
    window.addEventListener('hashchange', go);
    return () => {
      live = false;
      window.removeEventListener('hashchange', go);
    };
  }, [doc]);

  const [h1a, h1b] = splitTitle(s.title);
  const title = (
    <>
      <span style={{ color: accent }}>{h1a}</span>
      {h1b}
    </>
  );
  const kicker = <div class="rt-kicker">{readerKicker(s)}</div>;
  return (
    <div class="rd" style={{ '--accent': accent }}>
      {doc.mathDefs && <div class="rd-defs" aria-hidden="true" dangerouslySetInnerHTML={{ __html: doc.mathDefs }} />}
      {doc.story ? (
        <StoryPage
          key={doc.slug}
          story={doc.story}
          sections={sections}
          head={
            <>
              {kicker}
              <h1>{title}</h1>
              <p class="rd-result">{doc.story.result}</p>
              <Actions sum={s} accent={accent} />
            </>
          }
        />
      ) : (
        <>
          <header class="rd-head rd-bare">
            {kicker}
            <h1>{title}</h1>
            <p>{minutes(sum(sections.map((x) => x.words)))} minute read</p>
            <Actions sum={s} accent={accent} />
          </header>
          <FullText sections={sections} />
        </>
      )}
    </div>
  );
}

export function Reader({ data, params }: PageProps) {
  const accent = PAGE_ACCENT.sum;
  const slug = params?.slug ?? '';
  const s = data.sums.find((x) => x.slug === slug);
  const load = useSummaryDoc(slug, !!s);

  if (!s) {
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
  if (load.doc) return <Body doc={load.doc} sum={s} accent={accent} />;
  const [h1a, h1b] = splitTitle(s.title);
  return (
    <>
      <PageHeader kicker={readerKicker(s)} h1a={h1a} h1b={h1b} lede={s.desc} side={[]} sideLabel="" accent={accent} />
      <p class="rt-lede" role={load.error ? 'alert' : 'status'}>
        {load.error ? 'This summary could not be loaded (' + load.error + '). Reload the page to try again.' : 'Loading the summary.'}
      </p>
    </>
  );
}
