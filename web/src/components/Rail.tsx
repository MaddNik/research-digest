import { Icon } from './Icon';
import { NAV, href, onLinkClick } from '../routes';
import type { PageKey } from '../lib/tokens';

interface RailProps {
  /** The page whose item is active; the reader marks Deep summaries. */
  active: PageKey | null;
  /** Colour of the logo: the current page accent. */
  accent: string;
}

/** Left rail of the mockup: logo, three groups, 2x24 px accent bar on the active item. Below 760 px a strip. */
export function Rail({ active, accent }: RailProps) {
  const current = active === 'reader' ? 'sum' : active;
  return (
    <nav class="rt-rail" aria-label="Pages">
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
            <span class="rt-bar" style={{ background: on ? n.color : 'transparent' }} />
            <span class="rt-ico">
              <Icon name={n.icon} size={21} />
            </span>
            <span class="rt-short">{n.short}</span>
          </a>
        );
      })}
    </nav>
  );
}
