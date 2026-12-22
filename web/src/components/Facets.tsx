import { SUMMARY_GROUP_COLOR } from '../lib/entries';
import type { PillRow } from '../lib/listEngine';
import { DOMAIN_COLOR, FIELD_COLOR, PAGE_ACCENT } from '../lib/tokens';
import { ROW_LABEL } from './Pills';

const PAPER_TYPE: Record<string, string> = { Paper: FIELD_COLOR.FHE, Resource: PAGE_ACCENT.tags };
const DOTS: Record<string, Record<string, string>> = { field: FIELD_COLOR, domain: DOMAIN_COLOR, group: SUMMARY_GROUP_COLOR, type: PAPER_TYPE };

const MAX_COLUMNS = 4;

/** Rows per column: the fewest that fit the filters, side by side, in four columns. */
export function facetRows(sizes: number[]): number {
  const most = Math.max(1, ...sizes);
  for (let rows = 1; rows < most; rows++) {
    if (sizes.reduce((sum, n) => sum + Math.ceil(n / rows), 0) <= MAX_COLUMNS) return rows;
  }
  return most;
}

interface FacetsProps {
  rows: PillRow[];
  /** Entry key of each filter by its pill key, for the dot colours. */
  entryKeys: Record<string, string | undefined>;
  accent: string;
  onPick: (key: string, value: string) => void;
}

/** The list filters side by side, one line per value with its count. Clicking the picked value removes the filter. */
export function Facets({ rows, entryKeys, accent, onPick }: FacetsProps) {
  const facets = rows.map((r) => ({ ...r, options: r.options.filter((o) => o.value !== 'All') }));
  const lines = facetRows(facets.map((f) => f.options.length));
  const spans = facets.map((f) => Math.max(1, Math.ceil(f.options.length / lines)));
  if (!facets.length) return null;
  return (
    <div class="rt-facets" style={{ '--accent': accent, '--cols': spans.reduce((a, b) => a + b, 0), '--lines': lines }}>
      {facets.map((f, i) => (
        <div key={f.key} role="group" aria-label={f.label} class="rt-facet" style={{ '--span': spans[i] }}>
          <div style={ROW_LABEL}>{f.label}</div>
          <div class="rt-facet-rows">
            {f.options.map((o) => {
              const on = o.value === f.value;
              const dot = DOTS[entryKeys[f.key] ?? '']?.[o.value];
              return (
                <button key={o.value} type="button" class="rt-facet-row" aria-pressed={on} data-none={o.n === 0} onClick={() => onPick(f.key, on ? 'All' : o.value)}>
                  {dot && <span class="rt-facet-dot" style={{ background: dot }} />}
                  <span class="rt-facet-label">{o.label}</span>
                  <span class="rt-facet-n">{o.n}</span>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
