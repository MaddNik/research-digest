import { useEffect, useRef, useState } from 'preact/hooks';
import { usePhone } from '../lib/phone';
import type { PageKey } from '../lib/tokens';
import { NAV, href, onLinkClick, type NavItem } from '../routes';
import { Icon, type IconName } from './Icon';

interface RailProps {
  /** The page whose item is active; the reader marks Deep summaries. */
  active: PageKey | null;
  /** Colour of the logo: the current page accent. */
  accent: string;
}

/** Icon over a short label; the active one has its icon in the section colour (and grey side lines, shell.css). */
function Face({ icon, label, color }: { icon: IconName; label: string; color: string | null }) {
  return (
    <>
      <span class="rt-cell" style={{ background: color ? '#17181B' : 'transparent' }} />
      <span class="rt-ico" style={{ color: color ?? 'inherit' }}>
        <Icon name={icon} size={21} />
      </span>
      <span class="rt-short">{label}</span>
    </>
  );
}

const faceColor = (on: boolean) => ({ color: on ? '#ECEDEF' : '#8A909A' });

function RailLink({ item, on }: { item: NavItem; on: boolean }) {
  return (
    <a
      class="rt-nav"
      href={item.href}
      onClick={item.external ? undefined : onLinkClick}
      aria-label={item.label}
      aria-current={on ? 'page' : undefined}
      style={faceColor(on)}
    >
      <Face icon={item.icon} label={item.short} color={on ? item.color : null} />
    </a>
  );
}

const ITEMS = NAV.filter((n): n is NavItem => 'key' in n);
const inPlace = (place: NavItem['phone']) => ITEMS.filter((n) => n.phone === place);
const MENUS = {
  topics: { label: 'Topics', icon: 'apps', items: inPlace('topics') },
  more: { label: 'More', icon: 'more_horiz', items: inPlace('more') },
} as const;
type Menu = keyof typeof MENUS;

/** Phones: a bar fixed to the bottom with four pages and two menus, Topics and More, that open above it. */
function PhoneBar({ current }: { current: PageKey | null }) {
  const [menu, setMenu] = useState<Menu | null>(null);
  const nav = useRef<HTMLElement>(null);
  useEffect(() => setMenu(null), [current]);
  useEffect(() => {
    if (!menu) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenu(null);
    const onPress = (e: Event) => !nav.current?.contains(e.target as Node) && setMenu(null);
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPress);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPress);
    };
  }, [menu]);

  const menuButton = (key: Menu) => {
    const { label, icon, items } = MENUS[key];
    const inside = items.find((n) => n.key === current);
    return (
      <button
        type="button"
        class="rt-nav"
        aria-expanded={menu === key}
        aria-current={inside ? 'true' : undefined}
        onClick={() => setMenu(menu === key ? null : key)}
        style={faceColor(!!inside || menu === key)}
      >
        <Face icon={icon} label={label} color={inside?.color ?? null} />
      </button>
    );
  };
  const [home, ...rest] = inPlace('bar').map((n) => <RailLink key={n.key} item={n} on={n.key === current} />);

  return (
    <nav class="rt-rail" aria-label="Pages" ref={nav}>
      {menu && (
        <div class="rt-menu" role="group" aria-label={MENUS[menu].label}>
          {MENUS[menu].items.map((n) => (
            <RailLink key={n.key} item={n} on={n.key === current} />
          ))}
        </div>
      )}
      {home}
      {menuButton('topics')}
      {rest}
      {menuButton('more')}
    </nav>
  );
}

/** Page navigation: the left rail with the logo and three groups; on phones the bottom bar. */
export function Rail({ active, accent }: RailProps) {
  const current = active === 'reader' ? 'sum' : active;
  if (usePhone()) return <PhoneBar current={current} />;
  return (
    <nav class="rt-rail" aria-label="Pages">
      <a class="rt-logo" href={href('/')} onClick={onLinkClick} aria-label="Research tracker, home" title="Research tracker" style={{ color: accent }}>
        <Icon name="travel_explore" size={26} />
      </a>
      {NAV.map((n) =>
        'head' in n ? (
          <div key={n.head} class="rt-head">
            {n.head}
          </div>
        ) : (
          <RailLink key={n.key} item={n} on={n.key === current} />
        ),
      )}
    </nav>
  );
}
