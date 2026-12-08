import type {Product, Variant} from '@/lib/types';

export type Selection = Record<string, string>;

/** Options with only the values some variant actually has, in the product's declared order. */
export function selectableOptions(product: Product): {name: string; values: string[]}[] {
  return product.options
    .map((o) => ({name: o.name, values: o.values.filter((v) => product.variants.some((x) => x.optionValues[o.name] === v))}))
    .filter((o) => o.values.length > 0);
}

/** First in-stock variant's values, so the page opens on something purchasable. */
export function defaultSelection(product: Product): Selection {
  const variant = product.variants.find((v) => v.stock > 0) ?? product.variants[0];
  return variant ? {...variant.optionValues} : {};
}

export function findVariant(product: Product, selection: Selection): Variant | undefined {
  return product.variants.find((v) => Object.entries(v.optionValues).every(([name, value]) => selection[name] === value));
}

/**
 * Whether any in-stock variant has `value` for `name`. Values reachable only through other choices stay
 * enabled: choosing one moves the other options to a matching variant (see `choose`).
 */
export function isAvailable(product: Product, name: string, value: string): boolean {
  return product.variants.some((v) => v.stock > 0 && v.optionValues[name] === value);
}

/**
 * Picks `value` for `name`. Keeps the other choices when that lands on an in-stock variant; otherwise
 * moves to the closest variant with this value (in stock first), so a click never leaves the shopper on nothing.
 */
export function choose(product: Product, selection: Selection, name: string, value: string): Selection {
  const next = {...selection, [name]: value};
  const exact = findVariant(product, next);
  if (exact && exact.stock > 0) return next;
  const withValue = product.variants.filter((v) => v.optionValues[name] === value);
  const fallback = withValue.find((v) => v.stock > 0) ?? exact ?? withValue[0];
  return fallback ? {...fallback.optionValues} : next;
}
