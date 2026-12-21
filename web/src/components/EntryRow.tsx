import type { ComponentChildren } from 'preact';
import { useState } from 'preact/hooks';
import type { Entry } from '../lib/entries';
import { one } from '../lib/listEngine';
import type { ListName, RtLists, RtToggle } from '../lib/bookmarks';
import { href, onLinkClick } from '../routes';
import { Icon, type IconName } from './Icon';

/** Slug of a post URL (`/research-digest/posts/<slug>/`), else ''. */
export function postSlug(url: string): string {
  const m = url.match(/\/posts\/([^/]+)\/?$/);
  return m ? decodeURIComponent(m[1]) : '';
}

/** Archive filtered to one keyword over all dates, so older keywords show their papers. */
export const archiveTagHref = (tag: string) => href('/archives/') + '?pill.tag=' + encodeURIComponent(tag) + '&pre=all';

/** The `rt_lists` item of a paper, deep summary or tool row, in the old site's shape. */
export function rtItem(e: Entry): RtToggle {
  const cat = e.kind === 'Paper' ? one(e.keys.field) : e.kind === 'Deep Summary' ? one(e.keys.group) : one(e.keys.category);
  const tags = e.keys.tags;
  return { id: e.id, title: e.title, url: e.url, cat: cat || 'Other', kind: e.kind, tags: Array.isArray(tags) ? tags : [] };
}

const LISTABLE = new Set(['Paper', 'Deep Summary', 'Tool']);

interface EntryRowProps {
  entry: Entry;
  compact: boolean;
  accent: string;
  lists: RtLists;
  onToggle: (list: ListName, item: RtToggle) => void;
  /** Opens the paper panel (paper rows). */
  onOpenPaper: (slug: string) => void;
  /** Page-specific actions after the kind's own (Add to calendar on conference rows). */
  extra?: ComponentChildren;
  /** Adds a Close details button last (the conference calendar's details strip). */
  onClose?: () => void;
}

/** 36 px square icon button of rows and the panel. */
export const ACT_STYLE = {
  width: '36px',
  height: '36px',
  boxSizing: 'border-box',
  borderRadius: '8px',
  background: 'transparent',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
} as const;

/** Toggle action; with `expanded` it reports aria-expanded instead of aria-pressed (disclosure). */
function ActButton({ icon, label, on, accent, onClick, expanded }: { icon: IconName; label: string; on: boolean; accent: string; onClick: () => void; expanded?: boolean }) {
  return (
    <button
      type="button"
      class="rt-o"
      aria-label={label}
      title={label}
      aria-pressed={expanded === undefined ? on : undefined}
      aria-expanded={expanded}
      onClick={onClick}
      style={{ ...ACT_STYLE, border: `1px solid ${on ? accent : '#2A2D33'}`, color: on ? accent : '#8A909A' }}
    >
      <Icon name={icon} size={19} />
    </button>
  );
}

/** One-shot action (Add to calendar, Close details): a plain button, not a toggle. */
export function ActAction({ icon, label, onClick }: { icon: IconName; label: string; onClick: () => void }) {
  return (
    <button type="button" class="rt-o" aria-label={label} title={label} onClick={onClick} style={{ ...ACT_STYLE, border: '1px solid #2A2D33', color: '#8A909A' }}>
      <Icon name={icon} size={19} />
    </button>
  );
}

function ActLink({ icon, label, url, internal }: { icon: IconName; label: string; url: string; internal?: boolean }) {
  return (
    <a
      class="rt-o"
      href={url}
      aria-label={label}
      title={label}
      {...(internal ? { onClick: onLinkClick } : { target: '_blank', rel: 'noopener' })}
      style={{ ...ACT_STYLE, border: '1px solid #2A2D33', color: '#8A909A' }}
    >
      <Icon name={icon} size={19} />
    </a>
  );
}

const TITLE_STYLE = {
  display: 'block',
  margin: '7px 0 0',
  padding: 0,
  background: 'none',
  border: 0,
  textAlign: 'left',
  cursor: 'pointer',
  color: '#ECEDEF',
  fontFamily: 'Sora, sans-serif',
  fontSize: '16px',
  lineHeight: 1.4,
  fontWeight: 500,
  textDecoration: 'none',
} as const;

/** The one row every list shows, driven by Entry fields; actions follow the entry kind. */
export function EntryRow({ entry: e, compact, accent, lists, onToggle, onOpenPaper, extra, onClose }: EntryRowProps) {
  const [moreOpen, setMoreOpen] = useState(false);
  const tag = e.kind === 'Tag' ? e.id.slice(2) : '';
  const slug = e.kind === 'Paper' ? postSlug(e.url) : '';

  let title: ComponentChildren;
  if (slug) {
    title = (
      <button type="button" class="rt-title" onClick={() => onOpenPaper(slug)} style={TITLE_STYLE}>
        {e.title}
      </button>
    );
  } else {
    const internal = e.kind === 'Deep Summary' || e.kind === 'Tag' || e.kind === 'Paper';
    const url = tag ? archiveTagHref(tag) : e.url;
    title = url ? (
      <a class="rt-title" href={url} {...(internal ? { onClick: onLinkClick } : { target: '_blank', rel: 'noopener' })} style={TITLE_STYLE}>
        {e.title}
      </a>
    ) : (
      <span class="rt-title" style={{ ...TITLE_STYLE, cursor: 'default' }}>
        {e.title}
      </span>
    );
  }

  const actions: ComponentChildren[] = [];
  if (LISTABLE.has(e.kind)) {
    const saved = !!lists.saved[e.id];
    const toread = !!lists.toread[e.id];
    actions.push(
      <ActButton key="saved" icon={saved ? 'bookmark_fill' : 'bookmark'} label={saved ? 'Remove bookmark' : 'Bookmark'} on={saved} accent={accent} onClick={() => onToggle('saved', rtItem(e))} />,
      <ActButton
        key="toread"
        icon={toread ? 'playlist_add_check' : 'playlist_add'}
        label={toread ? 'Remove from reading list' : 'Add to reading list'}
        on={toread}
        accent={accent}
        onClick={() => onToggle('toread', rtItem(e))}
      />,
    );
    if (e.repo) actions.push(<ActLink key="repo" icon="code" label="Repository" url={e.repo} />);
    if (e.docs) actions.push(<ActLink key="docs" icon="menu_book" label="Documentation" url={e.docs} />);
  } else if (e.kind === 'Conference' && e.url) {
    actions.push(<ActLink key="site" icon="open_in_new" label="Conference website" url={e.url} />);
  } else if (e.kind === 'Resource' && e.url) {
    actions.push(<ActLink key="open" icon="open_in_new" label="Open" url={e.url} />);
  } else if (tag) {
    actions.push(<ActLink key="archive" icon="arrow_forward" label="Show these papers in the archive" url={archiveTagHref(tag)} internal />);
  }
  if (extra) actions.push(extra);
  if (e.more.length > 0)
    actions.push(
      <ActButton
        key="more"
        icon={moreOpen ? 'keyboard_arrow_up' : 'keyboard_arrow_down'}
        label={moreOpen ? 'Hide panel and speakers' : 'Panel and speakers'}
        on={moreOpen}
        expanded={moreOpen}
        accent={accent}
        onClick={() => setMoreOpen(!moreOpen)}
      />,
    );
  if (onClose)
    actions.push(<ActAction key="close" icon="close" label="Close details" onClick={onClose} />);

  return (
    <article
      class="rt-row"
      style={{ display: 'flex', gap: '24px', margin: '0 -16px', borderBottom: '1px solid #1E2024', borderRadius: '6px', padding: compact ? '12px 16px' : '20px 16px' }}
    >
      <div class="rt-date" style={{ flex: '0 0 72px', paddingTop: '2px' }}>
        <div style={{ fontFamily: "'DM Mono', monospace", fontSize: '12px', color: '#C4C8CE' }}>{e.dateTop}</div>
        <div style={{ marginTop: '3px', fontFamily: "'DM Mono', monospace", fontSize: '11px', color: '#8A909A' }}>{e.dateSub}</div>
      </div>
      <div style={{ flex: '1 1 auto', minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontFamily: "'DM Mono', monospace", fontSize: '11px', letterSpacing: '0.12em', color: e.color }}>
          <span style={{ flex: '0 0 6px', width: '6px', height: '6px', borderRadius: '50%', background: e.color }} />
          {e.kicker}
        </div>
        {title}
        {!compact && e.desc && (
          <p
            style={{
              margin: '7px 0 0',
              fontSize: '14px',
              lineHeight: 1.6,
              color: '#A9AEB6',
              fontWeight: 300,
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}
          >
            {e.desc}
          </p>
        )}
        <div style={{ marginTop: '9px', fontFamily: "'DM Mono', monospace", fontSize: '12px', color: '#8A909A' }}>{e.meta}</div>
        {!compact && e.chips.length > 0 && (
          <div style={{ marginTop: '10px', display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {e.chips.map((c) => (
              <span key={c.k} style={{ padding: '4px 10px', border: '1px solid #2A2D33', borderRadius: '999px', fontSize: '11px', color: '#C4C8CE' }}>
                <span style={{ color: '#8A909A' }}>{c.k}</span> {c.v}
              </span>
            ))}
          </div>
        )}
        {moreOpen && e.more.length > 0 && (
          <div style={{ marginTop: '12px', paddingLeft: '14px', borderLeft: '1px solid #2A2D33', fontSize: '13px', lineHeight: 1.6, color: '#A9AEB6' }}>
            {e.more.map((m, i) => (
              <div key={i} style={{ marginTop: '4px' }}>
                {m}
              </div>
            ))}
          </div>
        )}
      </div>
      <div style={{ flex: '0 0 auto', display: 'flex', gap: '6px', alignItems: 'flex-start' }}>{actions}</div>
    </article>
  );
}
