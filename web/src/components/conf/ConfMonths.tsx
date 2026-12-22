/** Conference calendar, Months view: one card per month with up to 6 events (mockup calMonths). */
import { monthLabel } from '../../lib/dates';
import type { Entry } from '../../lib/entries';
import { one } from '../../lib/listEngine';
import { eventHref, onLinkClick } from '../../routes';
import { monthKeys } from './MonthGrid';

const CAP = 6;

/** Day or day range inside the start month ("2 to 6", "30" for an event running into the next month); "TBA" without fixed dates. */
export function dayText(e: Entry, tba: boolean): string {
  if (tba) return 'TBA';
  const a = +e.iso.slice(8, 10);
  const end = e.isoEnd || e.iso;
  const b = +end.slice(8, 10);
  return end.slice(0, 7) === e.iso.slice(0, 7) && b !== a ? a + ' to ' + b : String(a);
}

const evCount = (n: number) => n + (n === 1 ? ' EVENT' : ' EVENTS');

interface ConfMonthsProps {
  /** Filtered events, soonest first. */
  events: Entry[];
  isTba: (e: Entry) => boolean;
  /** Month the list is narrowed to ('' when none), drawn with the accent border. */
  picked: string;
  accent: string;
  onPick: (month: string) => void;
}

export function ConfMonths({ events, isTba, picked, accent, onPick }: ConfMonthsProps) {
  return (
    <div role="region" aria-label="Months" style={{ marginTop: '14px', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(232px, 1fr))', gap: '12px' }}>
      {monthKeys(events).map((k) => {
        const list = events.filter((e) => e.iso.slice(0, 7) === k);
        const label = monthLabel(k);
        return (
          <div key={k} style={{ border: `1px solid ${picked === k ? accent : '#1E2024'}`, borderRadius: '12px', padding: '14px 16px 12px', minHeight: '120px', boxSizing: 'border-box', minWidth: 0 }}>
            <button
              type="button"
              title={'Show only ' + label}
              onClick={() => onPick(k)}
              style={{ width: '100%', display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', padding: '0 0 8px', background: 'none', border: 0, cursor: 'pointer', fontFamily: 'Sora, sans-serif', color: '#ECEDEF' }}
            >
              <span style={{ fontSize: '15px', fontWeight: 500 }}>{label}</span>
              <span style={{ fontFamily: "'DM Mono', monospace", fontSize: '11px', color: list.length ? accent : '#4B515A' }}>{list.length ? evCount(list.length) : ''}</span>
            </button>
            {!list.length && <div style={{ paddingTop: '8px', fontSize: '12px', color: '#6F7681' }}>No events</div>}
            {list.slice(0, CAP).map((e) => (
              <a
                key={e.id}
                href={eventHref(e.id, window.location.search)}
                onClick={onLinkClick}
                data-month-event
                title={e.title + ', ' + e.meta}
                style={{ display: 'grid', gridTemplateColumns: '52px 8px minmax(0, 1fr)', columnGap: '8px', alignItems: 'center', padding: '6px 0', borderTop: '1px solid #17181B', textDecoration: 'none' }}
              >
                <span style={{ fontFamily: "'DM Mono', monospace", fontSize: '11px', color: '#C4C8CE' }}>{dayText(e, isTba(e))}</span>
                <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: e.color }} />
                <span style={{ minWidth: 0, fontSize: '12px', lineHeight: 1.35, color: '#ECEDEF', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {e.title.split(':')[0]} <span style={{ color: '#8A909A' }}>{one(e.keys.country)}</span>
                </span>
              </a>
            ))}
            {list.length > CAP && (
              <button
                type="button"
                onClick={() => onPick(k)}
                style={{ marginTop: '6px', padding: 0, background: 'none', border: 0, cursor: 'pointer', fontFamily: 'Sora, sans-serif', fontSize: '12px', color: accent }}
              >
                {'+' + (list.length - CAP) + ' more in the list'}
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
