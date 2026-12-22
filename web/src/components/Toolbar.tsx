import { Icon } from './Icon';
import { Segmented, type Segment } from './Segmented';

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

const DENSITY: Segment<Dens>[] = [
  { key: 'comfy', label: 'Comfortable rows', icon: 'view_agenda' },
  { key: 'compact', label: 'Compact rows', icon: 'view_headline' },
];

interface SelectProps {
  label: string;
  options: Option[];
  value: string;
  onPick: (key: string) => void;
}

function Select({ label, options, value, onPick }: SelectProps) {
  return (
    <label class="rt-select" style={SELECT_LABEL}>
      <span>{label}</span>
      <select aria-label={label} value={value} onChange={(e) => onPick((e.currentTarget as HTMLSelectElement).value)} style={{ ...FIELD_BOX, minWidth: '116px', padding: '0 10px', fontSize: '13px' }}>
        {options.map((o) => (
          <option key={o.key} value={o.key}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

/** Search, sort and group selects, density toggle. */
export function Toolbar(p: ToolbarProps) {
  return (
    <div style={{ marginTop: '18px', display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
      <label class="rt-search" style={{ flex: '1 1 260px', minWidth: 0, position: 'relative', display: 'block' }}>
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
      <Select label="Sort" options={p.sorts} value={p.sort} onPick={p.onSort} />
      <Select label="Group" options={p.groups} value={p.group} onPick={p.onGroup} />
      <Segmented label="Density" options={DENSITY} value={p.dens} accent={p.accent} onPick={p.onDens} iconOnly />
    </div>
  );
}
