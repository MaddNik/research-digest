import type { Entry } from '../lib/entries';
import { useLists } from '../lib/bookmarks';
import { runList, type ListConfig, type ListPage, type ListQuery } from '../lib/listEngine';
import { useListState } from '../lib/urlState';
import type { Field } from '../lib/tokens';
import type { Run } from '../lib/types';
import { DateBar } from './DateBar';
import { EntryRow } from './EntryRow';
import { Group } from './Group';
import { Icon } from './Icon';
import { PaperPanel, usePaperParam } from './PaperPanel';
import { ActiveChips, Pills } from './Pills';
import { Toolbar } from './Toolbar';
import '../styles/list.css';

export type ListState = [ListQuery, (patch: Partial<ListQuery>) => void];

interface ListSectionProps {
  page: ListPage | Field;
  /** The page's entries before any filter (`pageItems`). */
  items: Entry[];
  config: ListConfig;
  title: string;
  /** Plural noun of the count line and group counts ("papers", "events"). */
  unit: string;
  /** YYYY-MM-DD from the shell's `todayIso()`. */
  today: string;
  /** All runs, oldest first. */
  runs: Run[];
  accent: string;
  searchLabel?: string;
  emptyText?: string;
  /** The page's list state when the page also changes it (Home's field counts); else the section reads the URL itself. */
  state?: ListState;
}

const minMax = (vals: string[]) => {
  const v = vals.filter(Boolean).sort();
  return [v[0] ?? '', v[v.length - 1] ?? ''];
};

/** The shared list: toolbar, date bar, pills, active chips, groups with pagers, and the paper panel. */
export function ListSection(p: ListSectionProps) {
  const own = useListState(p.page);
  const [query, update] = p.state ?? own;
  const [lists, toggle] = useLists();
  const [paper, openPaper, closePaper] = usePaperParam();
  const { config, accent } = p;

  const runDates = p.runs.map((r) => r.date);
  const r = runList(p.items, query, config, p.today, runDates);
  const compact = r.dens === 'compact';
  const keys = r.groups.map((g) => g.key);
  const allShut = keys.length > 0 && r.groups.every((g) => g.shut);
  const canFold = r.group !== 'none' && keys.length > 1;
  const entryKeys = Object.fromEntries(config.pillDefs.map((d) => [d.key, d.entryKey]));
  const isConf = config.presets === 'conf';
  const [dMin, dMax] = isConf ? minMax(p.items.flatMap((e) => [e.iso, e.isoEnd ?? ''])) : [runDates[0] ?? '', runDates[runDates.length - 1] ?? ''];

  return (
    <section style={{ marginTop: '56px' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', justifyContent: 'space-between', gap: '12px' }}>
        <h2 style={{ margin: 0, fontSize: '26px', fontWeight: 400, letterSpacing: '-0.02em' }}>{p.title}</h2>
        <span style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <span style={{ fontFamily: "'DM Mono', monospace", fontSize: '12px', letterSpacing: '0.1em', color: '#8A909A' }}>
            {r.shown + ' OF ' + r.total + ' ' + p.unit.toUpperCase()}
          </span>
          {canFold && (
            <button
              type="button"
              class="rt-o"
              onClick={() => update({ shut: Object.fromEntries(keys.map((k) => [k, !allShut])) })}
              style={{
                height: '32px',
                padding: '0 12px',
                boxSizing: 'border-box',
                lineHeight: 1,
                whiteSpace: 'nowrap',
                borderRadius: '999px',
                background: 'transparent',
                border: '1px solid #2A2D33',
                color: '#A9AEB6',
                fontFamily: 'Sora, sans-serif',
                fontSize: '12px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
              }}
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
      {config.dated && (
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
      <Pills rows={r.pills} entryKeys={entryKeys} accent={accent} onPick={(key, v) => update({ pills: { ...query.pills, [key]: v } })} />
      <ActiveChips active={r.active} onClear={(k) => (k === 'q' ? update({ q: '' }) : update({ pills: { ...query.pills, [k]: '' } }))} />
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
            <EntryRow key={e.id} entry={e} compact={compact} accent={accent} lists={lists} onToggle={toggle} onOpenPaper={openPaper} />
          ))}
        </Group>
      ))}
      {r.shown === 0 && (
        <div style={{ marginTop: '32px', padding: '48px', border: '1px dashed #2A2D33', borderRadius: '12px', textAlign: 'center', color: '#A9AEB6', fontSize: '14px' }}>
          {p.emptyText ?? 'Nothing matches these filters.'}
        </div>
      )}
      {paper && <PaperPanel slug={paper} onClose={closePaper} />}
    </section>
  );
}
