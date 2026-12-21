import type { ComponentChildren } from 'preact';
import type { ListGroup } from '../lib/listEngine';
import { SUMMARY_GROUP_COLOR } from '../lib/entries';
import { DOMAIN_COLOR, FIELD_COLOR } from '../lib/tokens';
import { Icon } from './Icon';

const GREY = '#A9AEB6';

/** Group dot colour (mockup gcolor). */
export function groupColor(group: string, key: string): string {
  if (group === 'field') return (FIELD_COLOR as Record<string, string>)[key] || GREY;
  if (group === 'domain') return (DOMAIN_COLOR as Record<string, string>)[key] || GREY;
  if (group === 'group') return (SUMMARY_GROUP_COLOR as Record<string, string>)[key] || GREY;
  return '#4B515A';
}

interface GroupProps {
  g: ListGroup;
  /** Group key of the list (`none` hides the header). */
  group: string;
  /** Rows per page, for the pager text. */
  per: number;
  unit: string;
  onToggle: () => void;
  onPage: (page: number) => void;
  children: ComponentChildren;
}

const PAGER_BTN = {
  width: '32px',
  height: '32px',
  boxSizing: 'border-box',
  borderRadius: '8px',
  background: 'transparent',
  border: '1px solid #2A2D33',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
} as const;

/** One group: header that folds it, its page of rows, and the pager. */
export function Group({ g, group, per, unit, onToggle, onPage, children }: GroupProps) {
  const atStart = g.page === 0;
  const atEnd = g.page >= g.pages - 1;
  return (
    <div class="rt-group" style={{ marginTop: '28px' }}>
      {group !== 'none' && (
        <button
          type="button"
          class="rt-ghead"
          onClick={onToggle}
          aria-expanded={!g.shut}
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            padding: '0 0 10px',
            background: 'none',
            border: 0,
            borderBottom: '1px solid #2A2D33',
            cursor: 'pointer',
            color: '#ECEDEF',
            fontFamily: 'Sora, sans-serif',
            textAlign: 'left',
          }}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '15px', fontWeight: 500 }}>
            <span style={{ display: 'inline-flex', color: '#8A909A' }}>
              <Icon name={g.shut ? 'chevron_right' : 'keyboard_arrow_down'} size={20} />
            </span>
            <span style={{ flex: '0 0 8px', width: '8px', height: '8px', borderRadius: '50%', background: groupColor(group, g.key) }} />
            {g.label}
          </span>
          <span style={{ fontFamily: "'DM Mono', monospace", fontSize: '11px', letterSpacing: '0.1em', color: '#8A909A' }}>{g.count + ' ' + unit.toUpperCase()}</span>
        </button>
      )}
      {children}
      {!g.shut && g.pages > 1 && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '8px', paddingTop: '10px' }}>
          <span style={{ fontFamily: "'DM Mono', monospace", fontSize: '11px', color: '#8A909A' }}>
            {g.page * per + 1 + ' to ' + Math.min(g.count, g.page * per + per) + ' of ' + g.count}
          </span>
          <button type="button" class="rt-o" aria-label="Previous entries" disabled={atStart} onClick={() => onPage(g.page - 1)} style={{ ...PAGER_BTN, color: atStart ? '#3A3E45' : '#C4C8CE' }}>
            <Icon name="chevron_left" size={18} />
          </button>
          <button type="button" class="rt-o" aria-label="Next entries" disabled={atEnd} onClick={() => onPage(g.page + 1)} style={{ ...PAGER_BTN, color: atEnd ? '#3A3E45' : '#C4C8CE' }}>
            <Icon name="chevron_right" size={18} />
          </button>
        </div>
      )}
    </div>
  );
}
