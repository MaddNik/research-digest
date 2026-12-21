import { fmtDay, shiftDays } from '../lib/dates';
import { FIELDS, FIELD_COLOR, FIELD_SHORT, type Field } from '../lib/tokens';
import type { Run } from '../lib/types';
import { href, onLinkClick } from '../routes';
import { Icon } from './Icon';
import { PILL_STYLE } from './Pills';

/** The weekly digest workflow; running it by hand forces an update of the site. */
export const FORCE_UPDATE_URL = 'https://github.com/MaddNik/research-digest/actions/workflows/weekly-digest.yml';

/** Small link to run the weekly workflow by hand. */
export function ForceUpdateLink() {
  return (
    <a
      class="rt-o"
      href={FORCE_UPDATE_URL}
      target="_blank"
      rel="noopener"
      style={{ fontFamily: "'DM Mono', monospace", fontSize: '12px', letterSpacing: '0.04em', color: '#8A909A', textDecoration: 'underline', textUnderlineOffset: '3px' }}
    >
      Force update
    </a>
  );
}

/** Day of the next weekly run: the latest run plus whole weeks, the first such day not before `today`. */
export function nextRunDate(latest: string, today: string): string {
  let d = shiftDays(latest, 7);
  while (d < today) d = shiftDays(d, 7);
  return d;
}

const runTotal = (r: Run) => FIELDS.reduce((a, f) => a + (r.counts[f] || 0), 0);

/** "1 more than the run of 4 Dec (34). Next run 25 Dec." as the mockup's run.diff. */
export function runDiffText(runs: Run[], today: string): string {
  const last = runs[runs.length - 1];
  const prev = runs[runs.length - 2];
  const next = 'Next run ' + fmtDay(nextRunDate(last.date, today)) + '.';
  if (!prev) return next;
  const prevN = runTotal(prev);
  const dN = runTotal(last) - prevN;
  const how = dN === 0 ? 'Same as' : Math.abs(dN) + (dN > 0 ? ' more than' : ' fewer than');
  return how + ' the run of ' + fmtDay(prev.date) + ' (' + prevN + '). ' + next;
}

interface RunSummaryProps {
  /** All runs, oldest first; the last is summarised. */
  runs: Run[];
  today: string;
  accent: string;
  /** Sets the list's field pill. */
  onPick: (field: Field) => void;
}

/** Home's latest run: count, difference to the previous run, field split bar and field counts that filter the list. */
export function RunSummary({ runs, today, accent, onPick }: RunSummaryProps) {
  const last = runs[runs.length - 1];
  if (!last) return null;
  const fields = FIELDS.filter((f) => last.counts[f]).map((f) => ({ f, n: last.counts[f], title: FIELD_SHORT[f] + ': ' + last.counts[f] + ' papers' }));
  return (
    <>
      <section aria-label="This run" style={{ display: 'flex', flexWrap: 'wrap', gap: '40px 56px', alignItems: 'flex-end', padding: '40px 0 8px' }}>
        <div style={{ flex: '1 1 280px', minWidth: 0 }}>
          <div style={{ fontFamily: "'DM Mono', monospace", fontSize: '12px', letterSpacing: '0.14em', color: '#8A909A' }}>
            {'RUN OF ' + fmtDay(last.date).toUpperCase() + ' ' + last.date.slice(0, 4)}
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '16px', marginTop: '10px' }}>
            <span style={{ fontSize: '96px', lineHeight: 0.9, fontWeight: 300, letterSpacing: '-0.04em', color: accent }}>{runTotal(last)}</span>
            <span style={{ fontSize: '20px', color: '#ECEDEF' }}>new papers</span>
          </div>
          <div style={{ marginTop: '14px', fontSize: '14px', lineHeight: 1.5, color: '#A9AEB6' }}>{runDiffText(runs, today)}</div>
          <div style={{ marginTop: '8px' }}>
            <ForceUpdateLink />
          </div>
        </div>
        <div style={{ flex: '2 1 420px', minWidth: 0 }}>
          <div style={{ display: 'flex', gap: '2px', height: '10px' }}>
            {fields.map((x) => (
              <span key={x.f} title={x.title} style={{ flex: `${x.n} 1 0`, height: '10px', borderRadius: '3px', background: FIELD_COLOR[x.f] }} />
            ))}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(118px, 1fr))', gap: '4px 16px', marginTop: '14px' }}>
            {fields.map((x) => (
              <button
                key={x.f}
                type="button"
                class="rt-row"
                aria-label={x.title}
                title={x.title}
                onClick={() => onPick(x.f)}
                style={{ display: 'flex', alignItems: 'baseline', gap: '8px', padding: '6px 4px', background: 'none', border: 0, borderRadius: '6px', cursor: 'pointer', textAlign: 'left', fontFamily: 'Sora, sans-serif' }}
              >
                <span style={{ flex: '0 0 6px', width: '6px', height: '6px', borderRadius: '50%', background: FIELD_COLOR[x.f], alignSelf: 'center' }} />
                <span style={{ fontSize: '20px', fontWeight: 300, color: '#ECEDEF' }}>{x.n}</span>
                <span style={{ fontSize: '12px', color: '#A9AEB6' }}>{FIELD_SHORT[x.f]}</span>
              </button>
            ))}
          </div>
        </div>
      </section>
      <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: '12px' }}>
        <a
          class="rt-o"
          href={href('/analytics/')}
          onClick={onLinkClick}
          style={{ ...PILL_STYLE, display: 'inline-flex', gap: '6px', border: '1px solid #2A2D33', color: '#A9AEB6', textDecoration: 'none' }}
        >
          <Icon name="monitoring" size={18} />
          Charts for every run
        </a>
      </div>
    </>
  );
}
