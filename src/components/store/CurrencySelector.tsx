'use client';

import {useEffect} from 'react';
import {Selector} from '@astryxdesign/core/Selector';
import {site, type Currency} from '@/config/site';
import {parseCurrency} from '@/lib/currency';
import {setCurrency, useCurrency} from '@/lib/useCurrency';

const labels = {NGN: '₦ NGN', USD: '$ USD', GBP: '£ GBP'} as const;

export function CurrencySelector({currencies}: {currencies: Currency[]}) {
  const currency = useCurrency();
  // A currency the owner turned off falls back to naira (an external store, not React state).
  useEffect(() => {
    if (!currencies.includes(currency)) setCurrency(site.defaultCurrency);
  }, [currencies, currency]);

  if (currencies.length < 2) return null;
  return (
    <Selector
      label="Currency"
      isLabelHidden
      variant="ghost"
      size="sm"
      options={currencies.map((c) => ({value: c, label: labels[c]}))}
      value={currency}
      onChange={(value) => setCurrency(parseCurrency(value ?? undefined))}
    />
  );
}
