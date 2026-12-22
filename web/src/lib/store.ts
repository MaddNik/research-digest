/**
 * One localStorage key as a shared value: kept current across components in this tab and across tabs via the
 * `storage` event. A store that cannot be read gives `parse(null)`; one that cannot be written keeps the
 * change in memory for the session. Nothing here throws.
 */
import { useEffect, useState } from 'preact/hooks';

export interface LocalStore<T> {
  read(): T;
  write(value: T): void;
  /** The current value, re-rendering on every change. */
  use(): T;
  /** Test hook: forget the in-memory fallback. */
  reset(): void;
}

/** `parse` turns the raw text (null when absent) into a value and must not throw. */
export function localStore<T>(key: string, parse: (raw: string | null) => T): LocalStore<T> {
  /** Raw text a failed write left behind; read in place of the store until a write succeeds or another tab writes. */
  let memory: string | null = null;
  const listeners = new Set<(value: T) => void>();

  const read = (): T => {
    if (memory !== null) return parse(memory);
    try {
      return parse(globalThis.localStorage.getItem(key));
    } catch {
      return parse(null);
    }
  };

  const write = (value: T) => {
    const raw = JSON.stringify(value);
    try {
      globalThis.localStorage.setItem(key, raw);
      memory = null;
    } catch {
      memory = raw;
    }
    for (const listener of listeners) listener(parse(raw));
  };

  const use = (): T => {
    const [value, setValue] = useState<T>(read);
    useEffect(() => {
      const onStorage = (e: StorageEvent) => {
        if (e.key !== null && e.key !== key) return;
        memory = null;
        setValue(read());
      };
      const listener = (v: T) => setValue(v);
      listeners.add(listener);
      window.addEventListener('storage', onStorage);
      return () => {
        listeners.delete(listener);
        window.removeEventListener('storage', onStorage);
      };
    }, []);
    return value;
  };

  return { read, write, use, reset: () => (memory = null) };
}

export const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);

/** `raw` as a JSON object; anything else, or invalid JSON, reads as an empty one. */
export function parseObject(raw: string | null): Record<string, unknown> {
  try {
    const value: unknown = JSON.parse(raw || '{}');
    return isObject(value) ? value : {};
  } catch {
    return {};
  }
}
