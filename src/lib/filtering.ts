import {site} from '@/config/site';
import type {Facets, Product, ProductFilters, SortOption} from '@/lib/types';
import {sortOptions} from '@/lib/types';
import {priceRange} from '@/lib/product';

// Pure listing logic. The mock API uses it now; Phase 3 moves it into SQL, and these tests describe the contract.

export function applyFilters(products: Product[], filters: ProductFilters): Product[] {
  const {options = {}, inStockOnly, sort = 'featured', currency = site.defaultCurrency} = filters;
  const selected = Object.entries(options).filter(([, wanted]) => wanted.length > 0);
  // A product matches when ONE variant satisfies every selected option (and is in stock if asked),
  // so "Sterling Silver + in stock" excludes a chain whose only in-stock variant is gold.
  const matched = products.filter((p) =>
    p.variants.some(
      (v) =>
        (!inStockOnly || v.stock > 0) &&
        selected.every(([name, wanted]) => {
          if (!p.options.some((o) => o.name === name)) return false;
          return wanted.includes(v.optionValues[name]);
        }),
    ),
  );
  if (sort === 'featured') return matched;
  if (sort === 'newest') {
    // shortcut: "newest" = products tagged new first; switch to createdAt once the DB has it.
    return [...matched].sort((a, b) => Number(b.tags.includes('new')) - Number(a.tags.includes('new')));
  }
  const price = (p: Product) => priceRange(p, currency)?.amount ?? Number.POSITIVE_INFINITY;
  const dir = sort === 'price-asc' ? 1 : -1;
  return [...matched].sort((a, b) => dir * (price(a) - price(b)));
}

/** Option values that some variant actually has, in first-seen order, so no choice is a dead end. */
export function facetsFor(products: Product[]): Facets {
  const facets: Facets = {};
  for (const p of products) {
    for (const v of p.variants) {
      for (const [name, value] of Object.entries(v.optionValues)) {
        const values = (facets[name] ??= []);
        if (!values.includes(value)) values.push(value);
      }
    }
  }
  return facets;
}

type SearchParams = Record<string, string | string[] | undefined>;

/** URL ↔ filters: ?size=S&size=M&finish=18k+Gold&instock=1&sort=price-asc (option names lowercased). */
export function filtersFromSearchParams(params: SearchParams, facets: Facets): Pick<ProductFilters, 'options' | 'inStockOnly' | 'sort'> {
  const list = (v: string | string[] | undefined) => (v === undefined ? [] : Array.isArray(v) ? v : [v]);
  const options: Record<string, string[]> = {};
  for (const [name, values] of Object.entries(facets)) {
    // Only accept values the listing actually has: the URL is user input.
    const picked = list(params[name.toLowerCase()]).filter((v) => values.includes(v));
    if (picked.length) options[name] = picked;
  }
  const sortParam = list(params.sort)[0];
  const sort = sortOptions.find((s) => s === sortParam) as SortOption | undefined;
  return {options, inStockOnly: list(params.instock)[0] === '1', sort: sort ?? 'featured'};
}

/** Lower-cased words of a search query; ignores punctuation and very long input. */
export function queryWords(query: string): string[] {
  return query
    .slice(0, 100)
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);
}

/** Every query word must appear somewhere in the product's text, its category or its option values. */
export function matchesQuery(product: Product, categoryName: string, words: string[]): boolean {
  if (words.length === 0) return false;
  const haystack = [
    product.name,
    product.description,
    product.department,
    categoryName,
    ...product.tags,
    ...product.options.flatMap((o) => o.values),
  ]
    .join(' ')
    .toLowerCase();
  // Prefix match per word ("neck" finds "necklaces", "ring" finds "rings").
  const tokens = haystack.split(/[^\p{L}\p{N}]+/u);
  return words.every((w) => tokens.some((t) => t.startsWith(w)));
}
