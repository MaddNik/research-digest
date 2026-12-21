import home from '@material-symbols/svg-400/outlined/home.svg?raw';
import monitoring from '@material-symbols/svg-400/outlined/monitoring.svg?raw';
import waves from '@material-symbols/svg-400/outlined/waves.svg?raw';
import shieldLock from '@material-symbols/svg-400/outlined/shield_lock.svg?raw';
import enhancedEncryption from '@material-symbols/svg-400/outlined/enhanced_encryption.svg?raw';
import key from '@material-symbols/svg-400/outlined/key.svg?raw';
import memory from '@material-symbols/svg-400/outlined/memory.svg?raw';
import event from '@material-symbols/svg-400/outlined/event.svg?raw';
import description from '@material-symbols/svg-400/outlined/description.svg?raw';
import build from '@material-symbols/svg-400/outlined/build.svg?raw';
import sell from '@material-symbols/svg-400/outlined/sell.svg?raw';
import inventory2 from '@material-symbols/svg-400/outlined/inventory_2.svg?raw';
import bookmarks from '@material-symbols/svg-400/outlined/bookmarks.svg?raw';
import search from '@material-symbols/svg-400/outlined/search.svg?raw';
import info from '@material-symbols/svg-400/outlined/info.svg?raw';
import lock from '@material-symbols/svg-400/outlined/lock.svg?raw';
import travelExplore from '@material-symbols/svg-400/outlined/travel_explore.svg?raw';

const ICONS: Record<string, string> = {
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
};

const VIEW_BOX = '0 -960 960 960';

/** Inner markup of a Material Symbols SVG file, without its outer svg element. */
function innerMarkup(raw: string): string {
  return raw.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
}

const INNER: Record<string, string> = Object.fromEntries(
  Object.entries(ICONS).map(([name, raw]) => [name, innerMarkup(raw)]),
);

interface IconProps {
  name: string;
  size?: number;
}

export function Icon({ name, size = 20 }: IconProps) {
  const markup = INNER[name];
  if (markup === undefined) return null;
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
