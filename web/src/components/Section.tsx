import type { ComponentChildren } from 'preact';

interface SectionProps {
  id: string;
  title: string;
  note: string;
  /** Smaller title over a hairline, with the note in mono (the half-width blocks). */
  mono?: boolean;
  children: ComponentChildren;
  style?: Record<string, string>;
}

/** Titled block of a page, with a note on the right of its title. */
export function Section({ id, title, note, mono, children, style }: SectionProps) {
  return (
    <section aria-labelledby={id} style={{ minWidth: 0, ...style }}>
      <div
        style={
          mono
            ? { display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: '12px', paddingBottom: '12px', borderBottom: '1px solid #1E2024' }
            : { display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', justifyContent: 'space-between', gap: '12px', marginBottom: '16px' }
        }
      >
        <h2 id={id} style={{ margin: 0, fontSize: mono ? '22px' : '26px', fontWeight: 400, letterSpacing: '-0.02em' }}>
          {title}
        </h2>
        <span style={mono ? { fontFamily: "'DM Mono', monospace", fontSize: '11px', letterSpacing: '0.1em', color: '#8A909A', textAlign: 'right' } : { fontSize: '13px', color: '#8A909A' }}>{note}</span>
      </div>
      {children}
    </section>
  );
}
