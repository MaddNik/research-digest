import type { PillRow } from '../lib/listEngine';
import { SUMMARY_GROUP_COLOR } from '../lib/entries';
import { DOMAIN_COLOR, FIELD_COLOR, PAGE_ACCENT } from '../lib/tokens';
import { Icon } from './Icon';

export const NO_DOT = '#4B515A';

/** Mono row label of the list section (WHEN, RUNS, FIELD, ACTIVE). */
export const ROW_LABEL = {
  flex: '0 0 80px',
  fontFamily: "'DM Mono', monospace",
  fontSize: '11px',
  letterSpacing: '0.12em',
  color: '#8A909A',
} as const;

/** Round 32 px pill button of the mockup (pills, WHEN presets). */
export const PILL_STYLE = {
  height: '32px',
  padding: '0 12px',
  boxSizing: 'border-box',
  borderRadius: '999px',
  background: 'transparent',
  fontFamily: 'Sora, sans-serif',
  fontSize: '12px',
  lineHeight: 1,
  whiteSpace: 'nowrap',
  cursor: 'pointer',
  display: 'inline-flex',
  alignItems: 'center',
} as const;

const PAPER_TYPE: Record<string, string> = { Paper: FIELD_COLOR.FHE, Resource: PAGE_ACCENT.tags };

/**
 * Dot colour of a pill value, as the mockup's per-page `colorOf`: field, domain, area and type by their
 * colours, tools categories and topic keywords in the page accent, continents and USE without one.
 */
export function pillDot(entryKey: string | undefined, value: string, accent: string): string {
  if (value === 'All') return NO_DOT;
  const table: Record<string, Record<string, string>> = {
    field: FIELD_COLOR,
    domain: DOMAIN_COLOR,
    group: SUMMARY_GROUP_COLOR,
    type: PAPER_TYPE,
  };
  if (entryKey && table[entryKey]) return table[entryKey][value] || NO_DOT;
  if (entryKey === 'category' || entryKey === 'tags') return accent;
  return NO_DOT;
}

interface PillsProps {
  rows: PillRow[];
  /** Entry key of each pill row by its pill key, for the dot colours. */
  entryKeys: Record<string, string | undefined>;
  accent: string;
  onPick: (key: string, value: string) => void;
}

/** Pill rows with per-value counts. */
export function Pills({ rows, entryKeys, accent, onPick }: PillsProps) {
  return (
    <>
      {rows.map((pr) => (
        <div key={pr.key} style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px', marginTop: '12px' }}>
          <span style={{ ...ROW_LABEL, lineHeight: '32px' }}>{pr.label}</span>
          {pr.options.map((o) => {
            const on = o.value === pr.value;
            return (
              <button
                key={o.value}
                type="button"
                class="rt-o rt-pill"
                aria-pressed={on}
                onClick={() => onPick(pr.key, o.value)}
                style={{ ...PILL_STYLE, gap: '8px', border: `1px solid ${on ? accent : '#2A2D33'}`, color: on ? accent : '#A9AEB6' }}
              >
                <span style={{ flex: '0 0 6px', width: '6px', height: '6px', borderRadius: '50%', background: pillDot(entryKeys[pr.key], o.value, accent) }} />
                <span class="rt-pill-label" style={{ lineHeight: 1 }}>
                  {o.label}
                </span>
                {o.n !== null && (
                  <span class="rt-pill-n" style={{ lineHeight: 1, fontFamily: 'Sora, sans-serif', fontSize: '11px', fontVariantNumeric: 'tabular-nums', color: '#8A909A' }}>
                    {o.n}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      ))}
    </>
  );
}

interface ActiveChipsProps {
  active: { label: string; clearKey: string }[];
  onClear: (clearKey: string) => void;
}

/** ACTIVE row: filters set outside the pill rows, each a chip that clears it. */
export function ActiveChips({ active, onClear }: ActiveChipsProps) {
  if (!active.length) return null;
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px', marginTop: '12px' }}>
      <span style={ROW_LABEL}>ACTIVE</span>
      {active.map((a) => (
        <button
          key={a.clearKey}
          type="button"
          class="rt-o"
          onClick={() => onClear(a.clearKey)}
          style={{
            minHeight: '32px',
            padding: '0 8px 0 12px',
            borderRadius: '999px',
            background: '#17181B',
            border: '1px solid #2A2D33',
            color: '#ECEDEF',
            fontFamily: 'Sora, sans-serif',
            fontSize: '12px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
          }}
        >
          {a.label}
          <span style={{ display: 'inline-flex', color: '#8A909A' }}>
            <Icon name="close" size={16} />
          </span>
        </button>
      ))}
    </div>
  );
}
