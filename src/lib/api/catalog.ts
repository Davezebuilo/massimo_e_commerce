// The only place pages get catalog data from. Signatures are the backend contract (PLAN.md §5).
import type {Category, Collection, Department, Facets, Product, ProductFilters, ProductScope} from '@/lib/types';
import {applyFilters, facetsFor, matchesQuery, queryWords} from '@/lib/filtering';
import {categories, collections, products} from './_mock/catalog';

export const departments: Department[] = ['clothing', 'jewelry'];

export async function listCategories(department: Department): Promise<Category[]> {
  return categories.filter((c) => c.department === department);
}

export async function getCategory(department: Department, slug: string): Promise<Category | null> {
  return categories.find((c) => c.department === department && c.slug === slug) ?? null;
}

function scoped(filters: ProductScope): Product[] {
  const category = filters.categorySlug ? categories.find((c) => c.slug === filters.categorySlug) : undefined;
  const words = filters.query !== undefined ? queryWords(filters.query) : undefined;
  const categoryName = (p: Product) => categories.find((c) => c.id === p.categoryId)?.name ?? '';
  const inScope = products.filter(
    (p) =>
      p.status === 'active' &&
      (!filters.department || p.department === filters.department) &&
      (!filters.categorySlug || p.categoryId === category?.id) &&
      (!filters.tag || p.tags.includes(filters.tag)) &&
      (!filters.productIds || filters.productIds.includes(p.id)) &&
      (!words || matchesQuery(p, categoryName(p), words)),
  );
  // Curated collections keep the order the studio picked.
  return filters.productIds ? filters.productIds.flatMap((id) => inScope.find((p) => p.id === id) ?? []) : inScope;
}

export async function listProducts(filters: ProductFilters = {}): Promise<Product[]> {
  const matches = applyFilters(scoped(filters), filters);
  return filters.limit ? matches.slice(0, filters.limit) : matches;
}

/** Filter choices for a listing scope, before option filters apply. */
export async function listFacets(filters: ProductScope): Promise<Facets> {
  return facetsFor(scoped(filters));
}

export async function getProduct(slug: string): Promise<Product | null> {
  return products.find((p) => p.slug === slug && p.status === 'active') ?? null;
}

export async function listCollections(): Promise<Collection[]> {
  return collections;
}

export async function getCollection(slug: string): Promise<Collection | null> {
  return collections.find((c) => c.slug === slug) ?? null;
}

/** The listing scope a collection stands for. */
export function collectionScope(collection: Collection): ProductScope {
  return collection.productIds ? {productIds: collection.productIds} : {tag: collection.tag};
}
