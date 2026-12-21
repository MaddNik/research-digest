import type { RefObject } from 'preact';
import { useLayoutEffect, useState } from 'preact/hooks';

/** Width charts are drawn at before the element is measured, and where it cannot be (jsdom): the mockup's 1040. */
export const FALLBACK_WIDTH = 1040;

/**
 * The element's content width in whole pixels, followed with a ResizeObserver so charts are drawn at the
 * measured width. Falls back to `fallback` while the width reads 0 or where ResizeObserver is missing.
 */
export function useWidth(ref: RefObject<HTMLElement | null>, fallback = FALLBACK_WIDTH): number {
  const [width, setWidth] = useState(fallback);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => {
      const w = Math.round(el.clientWidth);
      if (w > 0) setWidth(w);
    };
    read();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return width;
}
