/**
 * My research items: every entry in the `rt_lists` store (papers, deep summaries, tools), each with its
 * list ("Bookmarked" or "To read") and kind as group keys. An id found in the site data gets that data's
 * full entry; an id the data no longer has (an old or removed item) keeps a row built from the stored
 * item, so nothing saved disappears and it can still be removed.
 */
import type { RtItem, RtLists } from './bookmarks';
import { paperEntry, searchText, SUMMARY_GROUP_COLOR, sumEntry, toolEntry, type Entry, type EntryKind } from './entries';
import { COLOR, FIELDS, FIELD_COLOR, FIELD_SHORT, PAGE_ACCENT, type Field } from './tokens';
import { SUMMARY_GROUPS, type SiteIndex, type SummaryGroup } from './types';

export const LIST_LABEL = { saved: 'Bookmarked', toread: 'To read' } as const;

/** Kind of a stored item; the old site wrote `kind: ''` for papers. */
function storedKind(item: RtItem): EntryKind {
  if (item.kind === 'Deep Summary' || item.kind === 'Tool' || item.kind === 'Paper') return item.kind;
  if (/\/summaries\//.test(item.url)) return 'Deep Summary';
  return /\/posts\//.test(item.url) || !item.kind ? 'Paper' : 'Tool';
}

/** A row from the stored item alone, with the keys `rtItem` reads back (field, group or category). */
export function storedEntry(id: string, item: RtItem): Entry {
  const kind = storedKind(item);
  const cat = String(item.cat || 'Other');
  const tags = Array.isArray(item.tags) ? item.tags.map(String) : [];
  const field = (FIELDS as readonly string[]).includes(cat) ? (cat as Field) : null;
  const group = (SUMMARY_GROUPS as readonly string[]).includes(cat) ? (cat as SummaryGroup) : 'Other';
  const keys: Entry['keys'] =
    kind === 'Paper' ? { field: cat, tags } : kind === 'Deep Summary' ? { group, tags } : { category: cat, tags };
  const color =
    kind === 'Tool' ? PAGE_ACCENT.tools : kind === 'Deep Summary' ? SUMMARY_GROUP_COLOR[group] : field ? FIELD_COLOR[field] : COLOR.textSecondary;
  const title = String(item.title || id);
  return {
    id,
    kind,
    title,
    meta: tags.join(', '),
    desc: '',
    iso: '',
    color,
    keys,
    text: searchText(title + ' ' + tags.join(' ')),
    sortTitle: title.toLowerCase(),
    fi: field ? FIELDS.indexOf(field) : FIELDS.length,
    url: String(item.url || ''),
    kicker: (kind === 'Paper' ? (field ? FIELD_SHORT[field] : cat) : kind + ' / ' + cat).toUpperCase(),
    dateTop: '',
    dateSub: 'saved',
    chips: [],
    more: [],
  };
}

/** Entries of both lists, bookmarked first, with `keys.list` and `keys.type` set. */
export function savedEntries(lists: RtLists, data: Pick<SiteIndex, 'posts' | 'sums' | 'tools'>): Entry[] {
  const known = new Map<string, () => Entry>();
  for (const p of data.posts) known.set(p.url, () => paperEntry(p));
  for (const s of data.sums) known.set(s.url, () => sumEntry(s));
  for (const t of data.tools) {
    const make = () => toolEntry(t);
    known.set(make().id, make);
  }
  const out: Entry[] = [];
  for (const list of ['saved', 'toread'] as const) {
    for (const [id, item] of Object.entries(lists[list])) {
      const base = known.get(id)?.() ?? storedEntry(id, item);
      out.push({ ...base, id, keys: { ...base.keys, list: LIST_LABEL[list], type: base.kind } });
    }
  }
  return out;
}
