'use client';

import {useSyncExternalStore} from 'react';

/**
 * A tiny localStorage-backed store for guest state (bag, wishlist).
 * shortcut: guest data lives in the browser only; Phase 3 syncs it to the server cart on login.
 */
export function createPersistedStore<T>(key: string, empty: T) {
  const listeners = new Set<() => void>();
  let cache: T | undefined;

  const read = (): T => {
    if (cache !== undefined) return cache;
    try {
      const raw = localStorage.getItem(key);
      cache = raw ? (JSON.parse(raw) as T) : empty;
    } catch {
      cache = empty; // corrupt or blocked storage: start fresh rather than crash the page
    }
    return cache;
  };

  const notify = () => listeners.forEach((l) => l());

  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    // Keep other tabs in step.
    const onStorage = (e: StorageEvent) => {
      if (e.key === key) {
        cache = undefined;
        listener();
      }
    };
    window.addEventListener('storage', onStorage);
    return () => {
      listeners.delete(listener);
      window.removeEventListener('storage', onStorage);
    };
  };

  return {
    get: read,
    set(next: T) {
      cache = next;
      try {
        localStorage.setItem(key, JSON.stringify(next));
      } catch {
        // Private mode or full storage: keep the in-memory value for this visit.
      }
      notify();
    },
    /** Server and first client render see `empty`; stored state applies after hydration. */
    use: () => useSyncExternalStore(subscribe, read, () => empty),
  };
}
