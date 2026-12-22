import type { ComponentChildren } from 'preact';
import { useLayoutEffect, useRef } from 'preact/hooks';
import { ACT_STYLE } from './EntryRow';
import { Icon } from './Icon';
import '../styles/list.css';

/** Focusable elements inside `root`, in document order. */
const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

interface DialogProps {
  label: string;
  onClose: () => void;
  /** Focus goes to the close button on open and whenever this changes (another item in the same dialog). */
  focusKey?: string;
  /** The content; it places the close button it is given. */
  children: (closeButton: ComponentChildren) => ComponentChildren;
}

/**
 * The app's modal overlay (papers and conference events). Escape closes; Tab and Shift+Tab stay inside
 * (aria-modal); focus moves in on open and goes back where it was on close.
 */
export function Dialog({ label, onClose, focusKey, children }: DialogProps) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  // Layout effects: the key handling and focus are in place as soon as the dialog is on screen.
  // The latest onClose, so a caller passing a new closure each render does not re-run the effect below.
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useLayoutEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCloseRef.current();
        return;
      }
      const root = dialogRef.current;
      if (e.key !== 'Tab' || !root) return;
      const items = [...root.querySelectorAll<HTMLElement>(FOCUSABLE)];
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      const inside = !!active && root.contains(active);
      if (e.shiftKey && (active === first || !inside)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (active === last || !inside)) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      if (prev && prev !== document.body && prev.isConnected) prev.focus();
    };
  }, []);

  useLayoutEffect(() => {
    closeRef.current?.focus();
  }, [focusKey]);

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(5,6,7,0.78)', overflowY: 'auto', padding: '48px 24px', boxSizing: 'border-box', zIndex: 20 }}>
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        class="rt-dialog"
        style={{ width: '100%', maxWidth: '760px', margin: '0 auto', background: '#0E0F11', color: '#ECEDEF', border: '1px solid #2A2D33', borderRadius: '14px', boxSizing: 'border-box' }}
      >
        {children(
          <button
            ref={closeRef}
            type="button"
            class="rt-o"
            onClick={onClose}
            aria-label="Close"
            style={{ ...ACT_STYLE, flex: '0 0 auto', border: '1px solid #2A2D33', color: '#A9AEB6' }}
          >
            <Icon name="close" size={19} />
          </button>,
        )}
      </div>
    </div>
  );
}

const tint = (hex: string) => `rgba(${parseInt(hex.slice(1, 3), 16)},${parseInt(hex.slice(3, 5), 16)},${parseInt(hex.slice(5, 7), 16)},0.14)`;
const MONO = { fontFamily: "'DM Mono', monospace", fontSize: '11px', letterSpacing: '0.1em' } as const;

interface DialogBandProps {
  color: string;
  /** Upper-case label in the coloured pill. */
  tag: string;
  /** Upper-case text beside the pill. */
  note: string;
  title: string;
  meta: string;
  facts: { k: string; v: string }[];
  close: ComponentChildren;
}

/** Top band of a dialog: coloured pill, note, close button, title, meta line and facts. */
export function DialogBand({ color, tag, note, title, meta, facts, close }: DialogBandProps) {
  return (
    <div class="rt-band" style={{ padding: '28px 36px 24px', background: '#141518', borderBottom: '1px solid #2A2D33', borderRadius: '14px 14px 0 0' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <span style={{ ...MONO, display: 'inline-flex', alignItems: 'center', gap: '7px', height: '26px', padding: '0 10px', borderRadius: '999px', background: tint(color), color }}>
            <span style={{ flex: '0 0 6px', width: '6px', height: '6px', borderRadius: '50%', background: color }} />
            {tag}
          </span>
          <span style={{ ...MONO, color: '#8A909A' }}>{note}</span>
        </div>
        {close}
      </div>
      <h2 style={{ margin: '14px 0 0', fontSize: '24px', lineHeight: 1.32, fontWeight: 500, letterSpacing: '-0.015em', color: '#ECEDEF' }}>{title}</h2>
      <div style={{ marginTop: '10px', fontFamily: "'DM Mono', monospace", fontSize: '12px', lineHeight: 1.5, color: '#A9AEB6' }}>{meta}</div>
      {facts.length > 0 && (
        <div style={{ marginTop: '16px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '12px' }}>
          {facts.map((f) => (
            <div key={f.k}>
              <div style={{ fontFamily: "'DM Mono', monospace", fontSize: '10px', letterSpacing: '0.14em', color: '#8A909A' }}>{f.k}</div>
              <div style={{ marginTop: '4px', fontSize: '13px', color: '#ECEDEF' }}>{f.v}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
