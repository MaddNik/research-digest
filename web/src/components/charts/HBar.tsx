/** One labelled horizontal bar with its number in text (the mockup's Sources and Papers by field rows). */

interface HBarProps {
  label: string;
  n: number;
  /** Muted text after the number, such as "53%". */
  note?: string;
  /** Bar length as a CSS width, relative to the largest row. */
  width: string;
  color: string;
}

export function HBar({ label, n, note, width, color }: HBarProps) {
  return (
    <div data-bar>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#A9AEB6' }}>
        <span>{label}</span>
        <span style={{ fontFamily: "'DM Mono', monospace", color: '#ECEDEF' }}>
          {n}
          {note && (
            <>
              {' '}
              <span style={{ color: '#8A909A' }}>{note}</span>
            </>
          )}
        </span>
      </div>
      <div aria-hidden="true" style={{ marginTop: '7px', height: '8px', background: '#141518', borderRadius: '4px' }}>
        <div style={{ height: '8px', width, background: color, borderRadius: '4px' }} />
      </div>
    </div>
  );
}
