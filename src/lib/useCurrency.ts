'use client';

import {useSyncExternalStore} from 'react';
import {site, type Currency} from '@/config/site';
import {CURRENCY_COOKIE, parseCurrency} from '@/lib/currency';

// Client-side currency store: the cookie is the source of truth (server reads it later at checkout);
// listeners let every price on the page re-render when the selector changes it.
const listeners = new Set<() => void>();
const cookiePattern = new RegExp(`(?:^|; )${CURRENCY_COOKIE}=([^;]*)`);

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
const read = () => parseCurrency(document.cookie.match(cookiePattern)?.[1]);

export function setCurrency(currency: Currency) {
  document.cookie = `${CURRENCY_COOKIE}=${currency}; path=/; max-age=31536000; samesite=lax`;
  listeners.forEach((l) => l());
}

/** Server and first client render use the default; the cookie value applies after hydration. */
export function useCurrency(): Currency {
  return useSyncExternalStore(subscribe, read, () => site.defaultCurrency);
}
