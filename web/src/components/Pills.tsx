import { Icon } from './Icon';

/** Mono row label of the list section (RUNS, FIELD, ACTIVE). */
export const ROW_LABEL = {
  flex: '0 0 80px',
  fontFamily: "'DM Mono', monospace",
  fontSize: '11px',
  letterSpacing: '0.12em',
  color: '#8A909A',
} as const;

/** Round 32 px pill button of the mockup (Collapse all, Clear filters). */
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
