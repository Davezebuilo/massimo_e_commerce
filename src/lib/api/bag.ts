'use server';

// Joins guest bag/wishlist ids (from localStorage, so untrusted) with live catalog data.
// Phase 3 replaces this with the server cart; the client keeps calling the same functions.
import type {BagItem, BagLine} from '@/lib/bag';
import {MAX_PER_LINE} from '@/lib/bag';
import type {Product} from '@/lib/types';
import {products} from './_mock/catalog';

const MAX_LINES = 50;
const isId = (v: unknown): v is string => typeof v === 'string' && v.length > 0 && v.length <= 100;

function cleanLines(input: unknown): BagLine[] {
  if (!Array.isArray(input)) return [];
  return input
    .slice(0, MAX_LINES)
    .filter(
      (l): l is BagLine =>
        !!l && isId(l.productId) && isId(l.variantId) && Number.isInteger(l.quantity) && l.quantity >= 1,
    )
    .map((l) => ({productId: l.productId, variantId: l.variantId, quantity: Math.min(l.quantity, MAX_PER_LINE)}));
}

export async function resolveBag(input: unknown): Promise<BagItem[]> {
  const items: BagItem[] = [];
  for (const line of cleanLines(input)) {
    const product = products.find((p) => p.id === line.productId && p.status === 'active');
    const variant = product?.variants.find((v) => v.id === line.variantId);
    if (!product || !variant) continue; // removed from the catalog: drop silently
    const image =
      product.images.find((i) => i.optionValue && Object.values(variant.optionValues).includes(i.optionValue)) ??
      product.images[0];
    items.push({
      ...line,
      name: product.name,
      slug: product.slug,
      image: image && {url: image.url, alt: image.alt},
      optionLabel: Object.values(variant.optionValues).join(' · '),
      stock: variant.stock,
      prices: Object.fromEntries(Object.entries(variant.prices).map(([c, p]) => [c, p?.amount])),
    });
  }
  return items;
}

export async function getProductsByIds(input: unknown): Promise<Product[]> {
  if (!Array.isArray(input)) return [];
  const ids = input.slice(0, MAX_LINES).filter(isId);
  return ids
    .map((id) => products.find((p) => p.id === id && p.status === 'active'))
    .filter((p): p is Product => !!p);
}
