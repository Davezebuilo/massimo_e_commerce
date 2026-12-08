'use client';

import {Text} from '@astryxdesign/core/Text';
import {formatMoney} from '@/lib/money';
import {priceRange} from '@/lib/product';
import {useCurrency} from '@/lib/useCurrency';
import type {Product} from '@/lib/types';

export function Price({product}: {product: Product}) {
  const currency = useCurrency();
  const range = priceRange(product, currency);
  if (!range) return <Text color="secondary">Unavailable in {currency}</Text>;
  return (
    <Text>
      {range.hasRange ? 'From ' : ''}
      {formatMoney(range.amount, currency)}
    </Text>
  );
}
