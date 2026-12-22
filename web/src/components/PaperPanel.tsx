import { useCallback, useEffect, useState } from 'preact/hooks';
import { useLists } from '../lib/bookmarks';
import { useSiteIndex } from '../lib/data';
import { fmtDay } from '../lib/dates';
import { paperEntry } from '../lib/entries';
import { markRead } from '../lib/readMarks';
import { findSummary, sourceFact, summaryRequestUrl } from '../lib/paperLinks';
import { FIELD_COLOR, FIELD_LABEL, FIELD_SHORT } from '../lib/tokens';
import { NAV_EVENT, href, onLinkClick } from '../routes';
import { Dialog, DialogBand } from './Dialog';
import { rtItem } from './EntryRow';
import { Icon } from './Icon';

/* ---------- ?paper=<slug> in the URL ---------- */

const PAPER_EVENT = 'rt:paper';
const readPaper = () => new URLSearchParams(window.location.search).get('paper') || null;

function writePaper(slug: string | null): void {
  const u = new URL(window.location.href);
  if (slug) u.searchParams.set('paper', slug);
  else u.searchParams.delete('paper');
  window.history.pushState(window.history.state, '', u.pathname + u.search + u.hash);
  window.dispatchEvent(new Event(PAPER_EVENT));
}

/**
 * The open paper from `?paper=<slug>`: opening pushes the parameter, closing pushes the URL without it,
 * back, forward and in-app navigation re-read it. Other query parameters are kept as they are.
 */
export function usePaperParam(): [string | null, (slug: string) => void, () => void] {
  const [slug, setSlug] = useState<string | null>(readPaper);
  useEffect(() => {
    const update = () => setSlug(readPaper());
    update();
    window.addEventListener('popstate', update);
    window.addEventListener(PAPER_EVENT, update);
    window.addEventListener(NAV_EVENT, update);
    return () => {
      window.removeEventListener('popstate', update);
      window.removeEventListener(PAPER_EVENT, update);
      window.removeEventListener(NAV_EVENT, update);
    };
  }, []);
  const close = useCallback(() => writePaper(null), []);
  return [slug, openPaper, close];
}

/** Opens the app's paper panel: pushes `?paper=<slug>`, keeping the other parameters. */
export const openPaper = (slug: string) => writePaper(slug);

/* ---------- bodies: data/bodies/<run-date>.json, one fetch per run ---------- */

const bodyCache = new Map<string, Promise<Record<string, string>>>();

/** Bodies of one run keyed by slug; a failed fetch is forgotten so a later open retries. */
export function loadBodies(run: string): Promise<Record<string, string>> {
  let p = bodyCache.get(run);
  if (!p) {
    p = fetch(`${import.meta.env.BASE_URL}data/bodies/${run}.json`)
      .then((r) => {
        if (!r.ok) throw new Error(`data/bodies/${run}.json: HTTP ${r.status}`);
        return r.json() as Promise<Record<string, string>>;
      })
      .catch((e: unknown) => {
        bodyCache.delete(run);
        throw e;
      });
    bodyCache.set(run, p);
  }
  return p;
}

/** Test hook: forget every cached run. */
export function _resetBodyCache(): void {
  bodyCache.clear();
}

/** Body HTML (from the build's markdown) to plain paragraphs, read as text, never inserted as HTML. */
export function bodyParagraphs(html: string): string[] {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const blocks = [...doc.body.querySelectorAll('p, li, blockquote, h1, h2, h3, h4, h5, h6, pre')].filter((el) => !el.parentElement?.closest('p, li, blockquote, pre'));
  const texts = (blocks.length ? blocks : [doc.body]).map((el) => (el.textContent ?? '').replace(/\s+/g, ' ').trim());
  return texts.filter(Boolean);
}

export const SHORT_AT = 420;

/** The mockup's SHORT: up to 420 characters, cut at the last sentence end past 160, else with "...". */
export function shorten(t: string): string {
  if (t.length <= SHORT_AT) return t;
  const cut = t.slice(0, SHORT_AT);
  const i = cut.lastIndexOf('. ');
  return i > 160 ? cut.slice(0, i + 1) : cut + '...';
}

const PARA_SEP = '\n\n';

/* ---------- the panel ---------- */

interface PaperPanelProps {
  slug: string;
  onClose: () => void;
}

/** Round 40 px action button of the panels, shared with the reader. */
export const BTN = {
  minHeight: '40px',
  padding: '0 18px',
  boxSizing: 'border-box',
  borderRadius: '999px',
  background: 'transparent',
  border: '1px solid #2A2D33',
  color: '#A9AEB6',
  fontFamily: 'Sora, sans-serif',
  fontSize: '13px',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  textDecoration: 'none',
} as const;

/** Paper overlay: field and date band, title, byline, facts, tags, description, body, actions. */
export function PaperPanel({ slug, onClose }: PaperPanelProps) {
  const { data } = useSiteIndex();
  const [lists, toggle] = useLists();
  const [body, setBody] = useState<string[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [open, setOpen] = useState(false);
  const post = data?.posts.find((p) => p.slug === slug) ?? null;

  useEffect(() => {
    if (post) markRead([post.url]);
  }, [post?.url]);

  useEffect(() => {
    setBody(null);
    setFailed(false);
    setOpen(false);
    if (!post) return;
    let live = true;
    loadBodies(post.date).then(
      (b) => live && setBody(b[post.slug] ? bodyParagraphs(b[post.slug]) : []),
      (e: unknown) => {
        console.error('Paper write-up could not be loaded:', e);
        if (live) setFailed(true);
      },
    );
    return () => {
      live = false;
    };
  }, [post?.slug, post?.date]);

  if (!data) return null;

  // An unknown slug (a renamed or removed paper, or an old link): a short note instead of the paper.
  if (!post) {
    return (
      <Dialog label="Paper not found" onClose={onClose}>
        {(closeButton) => (
          <div class="rt-band" style={{ padding: '28px 36px 28px', background: '#141518', borderRadius: '14px' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '16px' }}>
              <h2 style={{ margin: 0, fontSize: '24px', lineHeight: 1.32, fontWeight: 500, letterSpacing: '-0.015em', color: '#ECEDEF' }}>Paper not found</h2>
              {closeButton}
            </div>
            <p style={{ margin: '14px 0 0', fontSize: '15px', lineHeight: 1.7, color: '#A9AEB6', fontWeight: 300 }}>
              No paper in the digest has the id "{slug}". It may have been renamed or removed; search or browse the{' '}
              <a href={href('/archives/') + '?pre=all'} onClick={onLinkClick} style={{ color: '#ECEDEF' }}>
                archive
              </a>
              .
            </p>
          </div>
        )}
      </Dialog>
    );
  }

  const color = FIELD_COLOR[post.field];
  const year = post.date.slice(0, 4);
  const entry = paperEntry(post);
  const saved = !!lists.saved[entry.id];
  const toread = !!lists.toread[entry.id];
  const summary = findSummary(post.link, data?.sums ?? []);
  const full = (body ?? []).join(PARA_SEP);
  const short = shorten(full);
  const shown = (open ? full : short).split(PARA_SEP);
  const facts = [
    { k: 'SOURCE', v: sourceFact(post.link) },
    { k: 'ADDED IN', v: 'Run of ' + fmtDay(post.date) },
    { k: 'FIELD', v: FIELD_LABEL[post.field] },
  ];

  return (
    <Dialog label="Paper" onClose={onClose} focusKey={post.slug}>
      {(closeButton) => (
        <>
          <DialogBand
            color={color}
            tag={FIELD_SHORT[post.field].toUpperCase()}
            note={fmtDay(post.date).toUpperCase() + ' ' + year}
            title={post.title}
            meta={post.byline}
            facts={facts}
            close={closeButton}
          />
          <div class="rt-pbody" style={{ padding: '24px 36px 32px' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {post.tags.map((t) => (
                <span key={t} style={{ padding: '4px 10px', border: '1px solid #2A2D33', borderRadius: '999px', fontSize: '11px', color: '#C4C8CE' }}>
                  {t.replace(/-/g, ' ')}
                </span>
              ))}
            </div>
            <p style={{ margin: '20px 0 0', fontSize: '15px', lineHeight: 1.7, color: '#ECEDEF' }}>{post.desc}</p>
            {failed && (
              <p style={{ margin: '14px 0 0', fontSize: '15px', lineHeight: 1.7, color: '#8A909A', fontWeight: 300 }}>The write-up could not be loaded.</p>
            )}
            {full && (
              <>
                <div class="rt-body">
                  {shown.map((t, i) => (
                    <p key={i} style={{ margin: '14px 0 0', fontSize: '15px', lineHeight: 1.7, color: '#A9AEB6', fontWeight: 300 }}>
                      {t}
                    </p>
                  ))}
                </div>
                {full.length > short.length && (
                  <button
                    type="button"
                    onClick={() => setOpen(!open)}
                    aria-expanded={open}
                    style={{ marginTop: '8px', padding: 0, background: 'none', border: 0, cursor: 'pointer', fontFamily: 'Sora, sans-serif', fontSize: '13px', color, display: 'flex', alignItems: 'center', gap: '4px' }}
                  >
                    <Icon name={open ? 'keyboard_arrow_up' : 'keyboard_arrow_down'} size={18} />
                    {open ? 'Show less' : 'Read the full write-up'}
                  </button>
                )}
              </>
            )}
            <div style={{ marginTop: '28px', display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
              <a href={post.link} target="_blank" rel="noopener" style={{ ...BTN, border: 0, background: color, color: '#0E0F11', fontWeight: 500 }}>
                <Icon name="open_in_new" size={18} />
                Open paper
              </a>
              {summary ? (
                <a class="rt-o" href={summary.url} onClick={onLinkClick} style={BTN}>
                  <Icon name="description" size={18} />
                  View deep summary
                </a>
              ) : (
                <a class="rt-o" href={summaryRequestUrl(post.title, post.link, post.field)} target="_blank" rel="noopener" style={BTN}>
                  <Icon name="description" size={18} />
                  Generate deep summary
                </a>
              )}
              <button type="button" class="rt-o" aria-pressed={saved} onClick={() => toggle('saved', rtItem(entry))} style={BTN}>
                <Icon name={saved ? 'bookmark_fill' : 'bookmark'} size={18} />
                {saved ? 'Bookmarked' : 'Bookmark'}
              </button>
              <button type="button" class="rt-o" aria-pressed={toread} onClick={() => toggle('toread', rtItem(entry))} style={BTN}>
                <Icon name={toread ? 'playlist_add_check' : 'playlist_add'} size={18} />
                To read
              </button>
            </div>
          </div>
        </>
      )}
    </Dialog>
  );
}
