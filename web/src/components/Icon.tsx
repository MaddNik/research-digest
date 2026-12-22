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
import bookmark from '@material-symbols/svg-300/outlined/bookmark.svg?raw';
import bookmarkFill from '@material-symbols/svg-300/outlined/bookmark-fill.svg?raw';
import playlistAdd from '@material-symbols/svg-300/outlined/playlist_add.svg?raw';
import playlistAddCheck from '@material-symbols/svg-300/outlined/playlist_add_check.svg?raw';
import openInNew from '@material-symbols/svg-300/outlined/open_in_new.svg?raw';
import close from '@material-symbols/svg-300/outlined/close.svg?raw';
import chevronLeft from '@material-symbols/svg-300/outlined/chevron_left.svg?raw';
import chevronRight from '@material-symbols/svg-300/outlined/chevron_right.svg?raw';
import keyboardArrowDown from '@material-symbols/svg-300/outlined/keyboard_arrow_down.svg?raw';
import keyboardArrowUp from '@material-symbols/svg-300/outlined/keyboard_arrow_up.svg?raw';
import unfoldMore from '@material-symbols/svg-300/outlined/unfold_more.svg?raw';
import unfoldLess from '@material-symbols/svg-300/outlined/unfold_less.svg?raw';
import viewAgenda from '@material-symbols/svg-300/outlined/view_agenda.svg?raw';
import viewHeadline from '@material-symbols/svg-300/outlined/view_headline.svg?raw';
import arrowForward from '@material-symbols/svg-300/outlined/arrow_forward.svg?raw';
import code from '@material-symbols/svg-300/outlined/code.svg?raw';
import menuBook from '@material-symbols/svg-300/outlined/menu_book.svg?raw';
import shuffle from '@material-symbols/svg-300/outlined/shuffle.svg?raw';
import calendarMonth from '@material-symbols/svg-300/outlined/calendar_month.svg?raw';
import calendarAddOn from '@material-symbols/svg-300/outlined/calendar_add_on.svg?raw';
import viewModule from '@material-symbols/svg-300/outlined/view_module.svg?raw';
import apps from '@material-symbols/svg-300/outlined/apps.svg?raw';
import moreHoriz from '@material-symbols/svg-300/outlined/more_horiz.svg?raw';
import gridOn from '@material-symbols/svg-300/outlined/grid_on.svg?raw';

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
  bookmark,
  bookmark_fill: bookmarkFill,
  playlist_add: playlistAdd,
  playlist_add_check: playlistAddCheck,
  open_in_new: openInNew,
  close,
  chevron_left: chevronLeft,
  chevron_right: chevronRight,
  keyboard_arrow_down: keyboardArrowDown,
  keyboard_arrow_up: keyboardArrowUp,
  unfold_more: unfoldMore,
  unfold_less: unfoldLess,
  view_agenda: viewAgenda,
  view_headline: viewHeadline,
  arrow_forward: arrowForward,
  code,
  menu_book: menuBook,
  shuffle,
  calendar_month: calendarMonth,
  calendar_add_on: calendarAddOn,
  view_module: viewModule,
  grid_on: gridOn,
  apps,
  more_horiz: moreHoriz,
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
