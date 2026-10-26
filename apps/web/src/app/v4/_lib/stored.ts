import { useSyncExternalStore } from "react";

/**
 * A localStorage-backed value shared across components. The server snapshot is always the
 * fallback, so hydration matches and the stored value applies on the first client render.
 */
export function createStoredValue<T>(key: string, fallback: T, parse: (raw: unknown) => T | null) {
  let cache: { value: T } | null = null;
  const listeners = new Set<() => void>();

  const read = (): T => {
    if (cache) return cache.value;

    let value = fallback;

    try {
      value = parse(JSON.parse(localStorage.getItem(key) ?? "null")) ?? fallback;
    } catch {
      // Unreadable storage falls back to the default.
    }

    cache = { value };

    return value;
  };

  const write = (next: T) => {
    cache = { value: next };

    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      // Private mode or a full quota: keep the in-memory value for this session.
    }

    for (const listener of listeners) listener();
  };

  const subscribe = (listener: () => void) => {
    listeners.add(listener);

    return () => {
      listeners.delete(listener);
    };
  };

  const useValue = () => useSyncExternalStore(subscribe, read, () => fallback);

  return { read, write, useValue };
}
