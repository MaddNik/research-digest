import { Icon } from './Icon';

type Dens = 'comfy' | 'compact';

interface Option {
  key: string;
  label: string;
}

interface ToolbarProps {
  q: string;
  searchLabel: string;
  sorts: Option[];
  sort: string;
  groups: Option[];
  group: string;
  dens: Dens;
  accent: string;
  onQ: (q: string) => void;
  onSort: (sort: string) => void;
  onGroup: (group: string) => void;
  onDens: (dens: Dens) => void;
}

const FIELD_BOX = {
  height: '44px',
  background: '#121316',
  border: '1px solid #2A2D33',
  borderRadius: '10px',
  color: '#ECEDEF',
  fontFamily: 'Sora, sans-serif',
} as const;

const SELECT_LABEL = { display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#8A909A' } as const;

const DENSITY: [Dens, string, 'view_agenda' | 'view_headline'][] = [
  ['comfy', 'Comfortable rows', 'view_agenda'],
  ['compact', 'Compact rows', 'view_headline'],
];

/** Search, sort and group selects, density toggle. */
export function Toolbar(p: ToolbarProps) {
  return (
    <div style={{ marginTop: '18px', display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
      <label style={{ flex: '1 1 260px', minWidth: 0, position: 'relative', display: 'block' }}>
        <span style={{ position: 'absolute', left: '14px', top: '13px', display: 'flex', color: '#8A909A' }}>
          <Icon name="search" size={18} />
        </span>
        <input
          class="rt-in"
          aria-label={p.searchLabel}
          placeholder={p.searchLabel}
          value={p.q}
          onInput={(e) => p.onQ((e.currentTarget as HTMLInputElement).value)}
          style={{ ...FIELD_BOX, width: '100%', boxSizing: 'border-box', padding: '0 14px 0 42px', fontSize: '14px', outline: 'none' }}
        />
      </label>
      <label style={SELECT_LABEL}>
        Sort
        <select aria-label="Sort" value={p.sort} onChange={(e) => p.onSort((e.currentTarget as HTMLSelectElement).value)} style={{ ...FIELD_BOX, padding: '0 10px', fontSize: '13px' }}>
          {p.sorts.map((o) => (
            <option key={o.key} value={o.key}>
              {o.label}
            </option>
          ))}
        </select>
      </label>
      <label style={SELECT_LABEL}>
        Group
        <select aria-label="Group" value={p.group} onChange={(e) => p.onGroup((e.currentTarget as HTMLSelectElement).value)} style={{ ...FIELD_BOX, padding: '0 10px', fontSize: '13px' }}>
          {p.groups.map((o) => (
            <option key={o.key} value={o.key}>
              {o.label}
            </option>
          ))}
        </select>
      </label>
      <div role="group" aria-label="Density" style={{ display: 'flex', height: '44px', border: '1px solid #2A2D33', borderRadius: '10px', overflow: 'hidden' }}>
        {DENSITY.map(([key, label, icon]) => {
          const on = p.dens === key;
          return (
            <button
              key={key}
              type="button"
              aria-label={label}
              title={label}
              aria-pressed={on}
              onClick={() => p.onDens(key)}
              style={{
                width: '44px',
                background: on ? '#17181B' : 'transparent',
                border: 0,
                cursor: 'pointer',
                color: on ? p.accent : '#8A909A',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Icon name={icon} size={20} />
            </button>
          );
        })}
      </div>
    </div>
  );
}
