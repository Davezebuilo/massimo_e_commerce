'use client';

import {Selector} from '@astryxdesign/core/Selector';
import {site} from '@/config/site';
import {parseCurrency} from '@/lib/currency';
import {setCurrency, useCurrency} from '@/lib/useCurrency';

const labels = {NGN: '₦ NGN', USD: '$ USD', GBP: '£ GBP'} as const;
const options = site.currencies.map((c) => ({value: c, label: labels[c]}));

export function CurrencySelector() {
  const currency = useCurrency();
  return (
    <Selector
      label="Currency"
      isLabelHidden
      variant="ghost"
      size="sm"
      options={options}
      value={currency}
      onChange={(value) => setCurrency(parseCurrency(value ?? undefined))}
    />
  );
}
