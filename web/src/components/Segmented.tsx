import { Icon, type IconName } from './Icon';

export interface Segment<K extends string> {
  key: K;
  label: string;
  icon?: IconName;
}

interface SegmentedProps<K extends string> {
  /** Accessible name of the group. */
  label: string;
  options: readonly Segment<K>[];
  /** Key of the picked option; none is marked when it is not in the list (a custom date range). */
  value: string;
  accent: string;
  onPick: (key: K) => void;
  /** Icons only; the label becomes the button's name and tooltip. */
  iconOnly?: boolean;
}

/** Joined buttons for a choice of exactly one: date presets, calendar view, row density. */
export function Segmented<K extends string>({ label, options, value, accent, onPick, iconOnly }: SegmentedProps<K>) {
  return (
    <div role="group" aria-label={label} class={iconOnly ? 'rt-seg rt-seg-icons' : 'rt-seg'} style={{ '--accent': accent }}>
      {options.map((o) => (
        <button key={o.key} type="button" aria-pressed={o.key === value} aria-label={iconOnly ? o.label : undefined} title={iconOnly ? o.label : undefined} onClick={() => onPick(o.key)}>
          {o.icon && <Icon name={o.icon} size={iconOnly ? 20 : 18} />}
          {!iconOnly && o.label}
        </button>
      ))}
    </div>
  );
}
