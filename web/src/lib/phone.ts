/** The phone layout, at the same width as the 760 px rules in the style sheets. */
import { useEffect, useState } from 'preact/hooks';

/** Undefined where there is no matchMedia (tests), which counts as a wide screen. */
const query = () => window.matchMedia?.('(max-width: 760px)');

export const isPhone = (): boolean => !!query()?.matches;

export function usePhone(): boolean {
  const [phone, setPhone] = useState(isPhone);
  useEffect(() => {
    const q = query();
    const update = () => setPhone(isPhone());
    q?.addEventListener('change', update);
    return () => q?.removeEventListener('change', update);
  }, []);
  return phone;
}
