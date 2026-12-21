import { afterAll, beforeAll } from 'vitest';

/** jsdom has no window.scrollTo (navigate calls it on a page change): a no-op for the file, restored after. */
export function stubScrollTo(): void {
  const orig = window.scrollTo;
  beforeAll(() => {
    window.scrollTo = (() => {}) as typeof window.scrollTo;
  });
  afterAll(() => {
    window.scrollTo = orig;
  });
}
