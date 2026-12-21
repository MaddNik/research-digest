import home from '@material-symbols/svg-300/outlined/home.svg?raw';
import monitoring from '@material-symbols/svg-300/outlined/monitoring.svg?raw';
import waves from '@material-symbols/svg-300/outlined/waves.svg?raw';
import shieldLock from '@material-symbols/svg-300/outlined/shield_lock.svg?raw';
import enhancedEncryption from '@material-symbols/svg-300/outlined/enhanced_encryption.svg?raw';
import key from '@material-symbols/svg-300/outlined/key.svg?raw';
import memory from '@material-symbols/svg-300/outlined/memory.svg?raw';
import event from '@material-symbols/svg-300/outlined/event.svg?raw';
import description from '@material-symbols/svg-300/outlined/description.svg?raw';
import build from '@material-symbols/svg-300/outlined/build.svg?raw';
import sell from '@material-symbols/svg-300/outlined/sell.svg?raw';
import inventory2 from '@material-symbols/svg-300/outlined/inventory_2.svg?raw';
import bookmarks from '@material-symbols/svg-300/outlined/bookmarks.svg?raw';
import search from '@material-symbols/svg-300/outlined/search.svg?raw';
import info from '@material-symbols/svg-300/outlined/info.svg?raw';
import lock from '@material-symbols/svg-300/outlined/lock.svg?raw';
import travelExplore from '@material-symbols/svg-300/outlined/travel_explore.svg?raw';

const ICONS = {
  home,
  monitoring,
  waves,
  shield_lock: shieldLock,
  enhanced_encryption: enhancedEncryption,
  key,
  memory,
  event,
  description,
  build,
  sell,
  inventory_2: inventory2,
  bookmarks,
  search,
  info,
  lock,
  travel_explore: travelExplore,
} satisfies Record<string, string>;

/** A key of the icon map: a typo fails type-checking. */
export type IconName = keyof typeof ICONS;

const VIEW_BOX = '0 -960 960 960';

/** Inner markup of a Material Symbols SVG file, without its outer svg element. */
function innerMarkup(raw: string): string {
  return raw.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
}

const INNER = Object.fromEntries(
  Object.entries(ICONS).map(([name, raw]) => [name, innerMarkup(raw)]),
) as Record<IconName, string>;

interface IconProps {
  name: IconName;
  size?: number;
}

export function Icon({ name, size = 20 }: IconProps) {
  const markup = INNER[name];
  return (
    <svg
      class="icon"
      width={size}
      height={size}
      viewBox={VIEW_BOX}
      aria-hidden="true"
      focusable="false"
      dangerouslySetInnerHTML={{ __html: markup }}
    />
  );
}
