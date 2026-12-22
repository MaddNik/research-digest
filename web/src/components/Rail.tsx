import { useEffect, useRef } from 'preact/hooks';
import { Icon } from './Icon';
import { NAV, href, onLinkClick } from '../routes';
import type { PageKey } from '../lib/tokens';

interface RailProps {
  /** The page whose item is active; the reader marks Deep summaries. */
  active: PageKey | null;
  /** Colour of the logo: the current page accent. */
  accent: string;
}

/**
 * Left rail of the mockup: logo, three groups; the active item has its icon in the
 * section colour and a grey line on either side (user, 2026-12-22). Below 760 px a bar fixed to the
 * bottom of the screen that scrolls sideways; it scrolls itself so the current page's item is in view.
 */
export function Rail({ active, accent }: RailProps) {
  const current = active === 'reader' ? 'sum' : active;
  const nav = useRef<HTMLElement>(null);
  useEffect(() => {
    const bar = nav.current;
    const item = bar?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!bar || !item || bar.scrollWidth <= bar.clientWidth) return;
    bar.scrollLeft = item.offsetLeft - (bar.clientWidth - item.offsetWidth) / 2;
  }, [current]);
  return (
    <nav class="rt-rail" aria-label="Pages" ref={nav}>
      <a class="rt-logo rt-hide" href={href('/')} onClick={onLinkClick} aria-label="Research tracker, home" title="Research tracker" style={{ color: accent }}>
        <Icon name="travel_explore" size={26} />
      </a>
      {NAV.map((n) => {
        if ('head' in n) {
          return (
            <div key={n.head} class="rt-head rt-hide">
              {n.head}
            </div>
          );
        }
        const on = n.key === current;
        return (
          <a
            key={n.key}
            class="rt-nav"
            href={n.href}
            onClick={n.external ? undefined : onLinkClick}
            aria-label={n.label}
            aria-current={on ? 'page' : undefined}
            style={{ color: on ? '#ECEDEF' : '#8A909A' }}
          >
            <span class="rt-cell" style={{ background: on ? '#17181B' : 'transparent' }} />
            <span class="rt-ico" style={{ color: on ? n.color : 'inherit' }}>
              <Icon name={n.icon} size={21} />
            </span>
            <span class="rt-short">{n.short}</span>
          </a>
        );
      })}
    </nav>
  );
}
