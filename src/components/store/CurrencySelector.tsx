'use client';

import {useSyncExternalStore} from 'react';
import {useRouter} from 'next/navigation';
import {Selector} from '@astryxdesign/core/Selector';
import {site} from '@/config/site';
import {CURRENCY_COOKIE, parseCurrency} from '@/lib/currency';

const labels = {NGN: '₦ NGN', USD: '$ USD', GBP: '£ GBP'} as const;
const options = site.currencies.map((c) => ({value: c, label: labels[c]}));
const cookiePattern = new RegExp(`(?:^|; )${CURRENCY_COOKIE}=([^;]*)`);

// The cookie only changes through this component, which refreshes the route, so no subscription is needed.
const subscribe = () => () => {};
const readCookie = () => parseCurrency(document.cookie.match(cookiePattern)?.[1]);

export function CurrencySelector() {
  const router = useRouter();
  // Server renders the default; the client reads the cookie after hydration.
  const currency = useSyncExternalStore(subscribe, readCookie, () => site.defaultCurrency);

  return (
    <Selector
      label="Currency"
      isLabelHidden
      variant="ghost"
      size="sm"
      options={options}
      value={currency}
      onChange={(value) => {
        const next = parseCurrency(value ?? undefined);
        document.cookie = `${CURRENCY_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
        router.refresh(); // server components re-read prices in the new currency
      }}
    />
  );
}
