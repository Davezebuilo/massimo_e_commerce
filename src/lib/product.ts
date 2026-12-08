import type {Currency} from '@/config/site';
import type {Product} from '@/lib/types';

/** Lowest price across variants in the currency, and whether variants differ ("From …"). */
export function priceRange(product: Product, currency: Currency): {amount: number; hasRange: boolean} | null {
  const amounts = product.variants
    .map((v) => v.prices[currency]?.amount)
    .filter((a): a is number => a !== undefined);
  if (amounts.length === 0) return null;
  const min = Math.min(...amounts);
  return {amount: min, hasRange: amounts.some((a) => a !== min)};
}

export type StockStatus = 'in_stock' | 'low_stock' | 'sold_out';

export function stockStatus(product: Product): StockStatus {
  const available = product.variants.filter((v) => v.stock > 0);
  if (available.length === 0) return 'sold_out';
  return available.every((v) => v.stock <= v.lowStockThreshold) ? 'low_stock' : 'in_stock';
}

/** Distinct finishes for jewelry swatch labels, e.g. ["18k Gold", "Sterling Silver"]. */
export function finishes(product: Product): string[] {
  return product.options.find((o) => o.name === 'Finish')?.values ?? [];
}
