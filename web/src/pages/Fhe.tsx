import { useEffect, useState } from 'preact/hooks';
import { ListSection } from '../components/ListSection';
import { PAGE_CONFIG, pageItems, type FheTile } from '../lib/listEngine';
import { useToday } from '../lib/today';
import { PAGE_ACCENT } from '../lib/tokens';
import { useListState } from '../lib/urlState';
import type { PageProps } from './common';
import { TopicHeader } from './Topic';

const TILES: [FheTile, string][] = [
  ['all', 'All FHE'],
  ['tfhe', 'TFHE'],
  ['fpga', 'FPGA implementations'],
  ['both', 'TFHE on FPGA'],
];

const LEDE = 'Papers on fully homomorphic encryption, with sub-sections for TFHE, FPGA implementations and TFHE on FPGA, plus curated TFHE resources.';

/** The picked tile lives in `?fhe=` (absent for All), outside the list state, so links and back keep it. */
function readTile(): FheTile {
  const v = new URLSearchParams(window.location.search).get('fhe');
  return TILES.some((t) => t[0] === v) ? (v as FheTile) : 'all';
}

export function Fhe({ data }: PageProps) {
  const today = useToday();
  const accent = PAGE_ACCENT.FHE;
  const state = useListState('FHE');
  const [tile, setTile] = useState<FheTile>(readTile);

  useEffect(() => {
    const onPop = () => setTile(readTile());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const pick = (t: FheTile) => {
    // One history entry: the list update pushes it (sending groups to their first page), then the tile is written into it.
    state[1]({ pg: {} });
    const u = new URL(window.location.href);
    if (t === 'all') u.searchParams.delete('fhe');
    else u.searchParams.set('fhe', t);
    window.history.replaceState(window.history.state, '', u.pathname + u.search + u.hash);
    setTile(t);
  };

  return (
    <>
      <TopicHeader data={data} field="FHE" lede={LEDE} />
      <div style={{ marginTop: '40px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
        {TILES.map(([key, label]) => {
          const n = pageItems('FHE', data, today, { fhe: key }).length;
          const on = tile === key;
          return (
            <button
              key={key}
              type="button"
              class="rt-o"
              aria-label={n + ' ' + label}
              aria-pressed={on}
              onClick={() => pick(key)}
              style={{
                minHeight: '92px',
                padding: '16px 18px',
                borderRadius: '12px',
                background: 'transparent',
                cursor: 'pointer',
                textAlign: 'left',
                fontFamily: 'Sora, sans-serif',
                border: `1px solid ${on ? accent : '#1E2024'}`,
                color: '#ECEDEF',
              }}
            >
              <span class="rt-tile-n" style={{ display: 'block', fontSize: '30px', fontWeight: 300, letterSpacing: '-0.02em', color: on ? accent : '#ECEDEF' }}>
                {n}
              </span>
              <span style={{ display: 'block', marginTop: '4px', fontSize: '13px', color: '#A9AEB6' }}>{label}</span>
            </button>
          );
        })}
      </div>
      <ListSection
        page="FHE"
        items={pageItems('FHE', data, today, { fhe: tile })}
        config={PAGE_CONFIG.FHE}
        title="Papers and curated resources"
        unit="items"
        today={today}
        runs={data.runs}
        accent={accent}
        state={state}
      />
    </>
  );
}
