import { useMemo, useState } from 'preact/hooks';
import { ConfMatrix } from '../components/conf/ConfMatrix';
import { ConfMonths } from '../components/conf/ConfMonths';
import { EventPanel } from '../components/conf/EventPanel';
import { MonthGrid, monthEnd, monthKeys } from '../components/conf/MonthGrid';
import { ActAction } from '../components/EntryRow';
import { Icon, type IconName } from '../components/Icon';
import { ListSection } from '../components/ListSection';
import { PageHeader } from '../components/PageHeader';
import type { Entry } from '../lib/entries';
import { downloadIcs } from '../lib/ics';
import { PAGE_CONFIG, pageItems, type ListResult } from '../lib/listEngine';
import { useToday } from '../lib/today';
import { PAGE_ACCENT } from '../lib/tokens';
import type { Conference } from '../lib/types';
import { useListState, useParam } from '../lib/urlState';
import { isUpcoming, nextDeadlineRows, type PageProps } from './common';

type View = 'grid' | 'months' | 'matrix';
const VIEW_KEYS: readonly View[] = ['grid', 'months', 'matrix'];
/** Switcher order of the mockup: Months, Calendar, By continent. */
const VIEWS: [View, string, IconName][] = [
  ['months', 'Months', 'view_module'],
  ['grid', 'Calendar', 'calendar_month'],
  ['matrix', 'By continent', 'grid_on'],
];

const LEDE = 'Semiconductor, photonics and cryptography conferences, sorted by date, with deadlines where they are published. Updated monthly.';

const byStart = (a: Entry, b: Entry) => (a.iso < b.iso ? -1 : a.iso > b.iso ? 1 : 0);

/**
 * Month the calendar opens on: that of the first event (by date) not over by today, but not before the start
 * of the list's window, so a window from a month click opens on that month. Else the first event's, else today's.
 */
export function firstMonth(events: Entry[], today: string, from: string): string {
  const e = events.find((x) => (x.isoEnd || x.iso) >= today) ?? events[0];
  if (!e) return (from || today).slice(0, 7);
  return (from > e.iso ? from : e.iso).slice(0, 7);
}

export function Conferences({ data }: PageProps) {
  const today = useToday();
  const accent = PAGE_ACCENT.conf;
  const state = useListState('conf');
  const [query, update] = state;
  const [view, setView] = useParam<View>('view', VIEW_KEYS, 'grid');
  const [month, setMonth] = useState('');
  const byId = useMemo(() => new Map<string, Conference>(data.confs.map((c) => ['c:' + c.name, c])), [data]);
  const ids = useMemo(() => [...byId.keys()], [byId]);
  // The open event, in ?event=, so back closes it and a link opens it.
  const [selected, setSelected] = useParam<string>('event', ids, '');
  const openConf = byId.get(selected);
  const isTba = (e: Entry) => !!byId.get(e.id)?.tba;

  const upcoming = data.confs.filter((c) => isUpcoming(c, today)).length;
  const countries = new Set(data.confs.map((c) => c.country)).size;
  const continents = new Set(data.confs.map((c) => c.continent)).size;

  /** Add to calendar for events with fixed dates. */
  const calendarAction = (e: Entry) => {
    const c = byId.get(e.id);
    return c && !c.tba ? <ActAction key="ics" icon="calendar_add_on" label="Add to calendar" onClick={() => downloadIcs(c, today)} /> : null;
  };

  /** A month click lists only that month (and continent, from the matrix). */
  const pickMonth = (k: string, cont?: string) => {
    setMonth('');
    update({ pre: '', from: k + '-01', to: monthEnd(k), ...(cont ? { pills: { ...query.pills, cont } } : {}) });
  };

  const calendar = (r: ListResult) => {
    const events = [...r.entries].sort(byStart);
    const months = monthKeys(events).length;
    const fixed = events.filter((e) => !isTba(e));
    const cur = month || firstMonth(fixed, today, r.window.from);
    const w = r.window;
    const picked = w.from && w.to && w.from.slice(0, 7) === w.to.slice(0, 7) ? w.from.slice(0, 7) : '';
    return (
      <>
        <div style={{ marginTop: '24px', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
          <span style={{ fontSize: '13px', color: '#8A909A' }}>
            {events.length + (events.length === 1 ? ' event' : ' events') + ' in ' + months + (months === 1 ? ' month' : ' months') + '. Click a month to list only that month.'}
          </span>
          <div role="group" aria-label="Calendar view" style={{ display: 'flex', border: '1px solid #2A2D33', borderRadius: '10px', overflow: 'hidden' }}>
            {VIEWS.map(([key, label, icon]) => {
              const on = view === key;
              return (
                <button
                  key={key}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setView(key)}
                  style={{
                    minHeight: '36px',
                    padding: '0 14px',
                    background: on ? '#17181B' : 'transparent',
                    border: 0,
                    cursor: 'pointer',
                    fontFamily: 'Sora, sans-serif',
                    fontSize: '12px',
                    color: on ? accent : '#8A909A',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  <Icon name={icon} size={18} />
                  {label}
                </button>
              );
            })}
          </div>
        </div>
        {view === 'months' && <ConfMonths events={events} isTba={isTba} picked={picked} accent={accent} onPick={(k) => pickMonth(k)} />}
        {view === 'matrix' && <ConfMatrix events={events} onPick={pickMonth} />}
        {view === 'grid' && (
          <MonthGrid
            events={fixed}
            month={cur}
            today={today}
            accent={accent}
            selected={selected}
            onMonth={setMonth}
            onSelect={setSelected}
          />
        )}
      </>
    );
  };

  return (
    <>
      <PageHeader
        kicker={'BROWSE / ' + upcoming + ' UPCOMING / ' + countries + ' COUNTRIES / ' + continents + ' CONTINENTS'}
        h1a="Conferences"
        h1b=""
        lede={LEDE}
        sideLabel="NEXT DEADLINES"
        side={nextDeadlineRows(data.confs, today, accent)}
        accent={accent}
      />
      <ListSection
        page="conf"
        items={pageItems('conf', data, today)}
        config={PAGE_CONFIG.conf}
        title="Conferences"
        unit="events"
        today={today}
        runs={data.runs}
        accent={accent}
        searchLabel="Search name, city or topic"
        state={state}
        extra={calendar}
        rowActions={calendarAction}
      />
      {openConf && <EventPanel conf={openConf} today={today} onClose={() => setSelected('')} />}
    </>
  );
}
