import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import type { Entry } from '../lib/entries';
import { useLists } from '../lib/bookmarks';
import { usePhone } from '../lib/phone';
import { readMarks } from '../lib/readMarks';
import { locate, runList, type ListConfig, type ListPage, type ListQuery, type ListResult } from '../lib/listEngine';
import { useListState, type UpdateList } from '../lib/urlState';
import type { Field } from '../lib/tokens';
import type { Run } from '../lib/types';
import { DateBar } from './DateBar';
import { EntryRow } from './EntryRow';
import { Facets } from './Facets';
import { Group } from './Group';
import { Icon } from './Icon';
import { openPaper } from './PaperPanel';
import { ActiveChips, PILL_STYLE } from './Pills';
import { Toolbar } from './Toolbar';
import '../styles/list.css';

/** Rows per group page on phones, where a row is three to five lines high. */
const PHONE_ROWS = 3;

const HEAD_BTN = { ...PILL_STYLE, gap: '6px', border: '1px solid #2A2D33', color: '#A9AEB6' } as const;

export type ListState = [ListQuery, UpdateList];

interface ListSectionProps {
  page: ListPage | Field;
  /** The page's entries before any filter (`pageItems`). */
  items: Entry[];
  config: ListConfig;
  title: string;
  /** Plural noun of the count line and group counts ("papers", "events"). */
  unit: string;
  /** YYYY-MM-DD as the shell read it once (`useToday()`). */
  today: string;
  /** All runs, oldest first. */
  runs: Run[];
  accent: string;
  searchLabel?: string;
  emptyText?: string;
  /** The page's list state when the page also changes it (Home's field counts); else the section reads the URL itself. */
  state?: ListState;
  /** Drawn between the filters and the groups, from the filtered list (the conference calendar). */
  extra?: (r: ListResult) => ComponentChildren;
  /** Page-specific row actions (Add to calendar). */
  rowActions?: (e: Entry) => ComponentChildren;
  /** Tag to tag_names.yml label, for the keyword chip (`tagNames`). */
  labels?: Record<string, string>;
  /** Entry to bring into view: filters that hide it are cleared, its group and page opened. */
  show?: string;
  /** Called once `show` is on screen. */
  onShown?: () => void;
}

/** Scrolls a row to the middle of the screen, puts the focus on its title and lights it up for a moment. */
function present(row: HTMLElement) {
  const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  row.scrollIntoView?.({ block: 'center', behavior: still ? 'auto' : 'smooth' });
  row.querySelector<HTMLElement>('.rt-title')?.focus({ preventScroll: true });
  row.animate?.([{ background: '#1E2024' }, { background: '#1E2024', offset: 0.6 }, { background: 'transparent' }], 3000);
}

const minMax = (vals: string[]) => {
  const v = vals.filter(Boolean).sort();
  return [v[0] ?? '', v[v.length - 1] ?? ''];
};

/** The shared list: toolbar, date bar, filters, active chips, groups with pagers. Paper rows open the app's panel via ?paper=. */
export function ListSection(p: ListSectionProps) {
  const own = useListState(p.page);
  const [query, update] = p.state ?? own;
  const [lists, toggle] = useLists();
  const { papers } = readMarks.use();
  const { accent } = p;
  const phone = usePhone();
  const config = phone ? { ...p.config, per: PHONE_ROWS } : p.config;
  // Phones keep the dates and filters behind a button.
  const [filtersOpen, setFiltersOpen] = useState(false);
  const showFilters = !phone || filtersOpen;

  const runDates = p.runs.map((r) => r.date);
  const items = p.items.map((e) => (papers[e.id] ? { ...e, read: true } : e));
  const list = (q: Partial<ListQuery>) => runList(items, q, config, p.today, runDates, p.labels);
  const r = list(query);
  const compact = r.dens === 'compact';
  const keys = r.groups.map((g) => g.key);
  const allShut = keys.length > 0 && r.groups.every((g) => g.shut);
  const canFold = r.group !== 'none' && keys.length > 1;
  const entryKeys = Object.fromEntries(config.pillDefs.map((d) => [d.key, d.entryKey]));
  const isConf = config.presets === 'conf';
  const [dMin, dMax] = isConf ? minMax(p.items.flatMap((e) => [e.iso, e.isoEnd ?? ''])) : [runDates[0] ?? '', runDates[runDates.length - 1] ?? ''];

  /** Back to the page's defaults; the search page keeps its query, which is the page. */
  const cleared: Partial<ListQuery> = { pills: {}, pre: config.defaults.pre ?? '', from: '', to: '', ...(config.searchChip === false ? {} : { q: '' }) };

  const section = useRef<HTMLElement>(null);
  const { show, onShown } = p;
  // One step per render until the row is there: clear the filters, open its group and page, scroll.
  useEffect(() => {
    if (!show) return;
    const at = locate(r, show);
    if (!at) {
      update(locate(list(cleared), show) ? cleared : { ...cleared, pre: 'all' }, true);
      return;
    }
    const g = r.groups.find((x) => x.key === at.key)!;
    if (g.shut || g.page !== at.page) {
      update({ shut: { ...query.shut, [at.key]: false }, pg: { ...query.pg, [at.key]: at.page } }, true);
      return;
    }
    const row = [...section.current!.querySelectorAll<HTMLElement>('[data-id]')].find((x) => x.dataset.id === show);
    if (row) present(row);
    onShown?.();
  });

  return (
    <section ref={section} style={{ marginTop: '56px' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', justifyContent: 'space-between', gap: '12px' }}>
        <h2 style={{ margin: 0, fontSize: '26px', fontWeight: 400, letterSpacing: '-0.02em' }}>{p.title}</h2>
        <span style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: phone ? '8px' : '8px 14px' }}>
          <span style={{ fontFamily: "'DM Mono', monospace", fontSize: '12px', letterSpacing: '0.1em', color: '#8A909A' }}>
            {r.shown + ' OF ' + r.total + ' ' + p.unit.toUpperCase()}
          </span>
          {phone && (config.dated || r.pills.length > 0) && (
            <button type="button" class="rt-o" aria-expanded={filtersOpen} onClick={() => setFiltersOpen(!filtersOpen)} style={HEAD_BTN}>
              <Icon name={filtersOpen ? 'keyboard_arrow_up' : 'keyboard_arrow_down'} size={17} />
              Filters
            </button>
          )}
          {r.filtered && (
            <button type="button" class="rt-o" onClick={() => update(cleared)} style={HEAD_BTN}>
              <Icon name="close" size={16} />
              Clear filters
            </button>
          )}
          {canFold && (
            <button
              type="button"
              class="rt-o"
              onClick={() => update({ shut: Object.fromEntries(keys.map((k) => [k, !allShut])) })}
              style={HEAD_BTN}
            >
              <Icon name={allShut ? 'unfold_more' : 'unfold_less'} size={17} />
              {allShut ? 'Expand all' : 'Collapse all'}
            </button>
          )}
        </span>
      </div>
      <Toolbar
        q={query.q}
        searchLabel={p.searchLabel ?? 'Search titles, keywords and authors'}
        sorts={config.sorts}
        sort={r.sort}
        groups={config.groups}
        group={r.group}
        dens={r.dens}
        accent={accent}
        onQ={(q) => update({ q })}
        onSort={(sort) => update({ sort })}
        onGroup={(group) => update({ group })}
        onDens={(dens) => update({ dens })}
      />
      {showFilters && config.dated && (
        <DateBar
          presets={r.presets}
          window={r.window}
          min={dMin}
          max={dMax}
          runs={config.presets === 'runs' || !config.presets ? p.runs : []}
          accent={accent}
          onPreset={(pre) => update({ pre, from: '', to: '' })}
          onRange={(from, to) => update({ pre: '', from, to })}
        />
      )}
      {showFilters && <Facets rows={r.pills} entryKeys={entryKeys} accent={accent} onPick={(key, v) => update({ pills: { ...query.pills, [key]: v } })} />}
      <ActiveChips active={r.active} onClear={(k) => (k === 'q' ? update({ q: '' }) : update({ pills: { ...query.pills, [k]: '' } }))} />
      {p.extra?.(r)}
      {r.groups.map((g) => (
        <Group
          key={g.key}
          g={g}
          group={r.group}
          per={r.per}
          unit={p.unit}
          onToggle={() => update({ shut: { ...query.shut, [g.key]: !g.shut } })}
          onPage={(n) => update({ pg: { ...query.pg, [g.key]: n } })}
        >
          {g.rows.map((e) => (
            <EntryRow key={e.id} entry={e} compact={compact} accent={accent} lists={lists} onToggle={toggle} onOpenPaper={openPaper} extra={p.rowActions?.(e)} />
          ))}
        </Group>
      ))}
      {r.shown === 0 && (
        <div style={{ marginTop: '32px', padding: '48px', border: '1px dashed #2A2D33', borderRadius: '12px', textAlign: 'center', color: '#A9AEB6', fontSize: '14px' }}>
          {p.emptyText ?? 'Nothing matches these filters.'}
        </div>
      )}
    </section>
  );
}
