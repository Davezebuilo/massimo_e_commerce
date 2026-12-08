// The only place pages get catalog data from. Signatures are the backend contract (PLAN.md §5).
import type {Category, Department, Facets, Product, ProductFilters} from '@/lib/types';
import {applyFilters, facetsFor} from '@/lib/filtering';
import {categories, products} from './_mock/catalog';

export const departments: Department[] = ['clothing', 'jewelry'];

export async function listCategories(department: Department): Promise<Category[]> {
  return categories.filter((c) => c.department === department);
}

export async function getCategory(department: Department, slug: string): Promise<Category | null> {
  return categories.find((c) => c.department === department && c.slug === slug) ?? null;
}

function scoped(filters: ProductFilters): Product[] {
  const category = filters.categorySlug ? categories.find((c) => c.slug === filters.categorySlug) : undefined;
  return products.filter(
    (p) =>
      p.status === 'active' &&
      (!filters.department || p.department === filters.department) &&
      (!filters.categorySlug || p.categoryId === category?.id) &&
      (!filters.tag || p.tags.includes(filters.tag)),
  );
}

export async function listProducts(filters: ProductFilters = {}): Promise<Product[]> {
  const matches = applyFilters(scoped(filters), filters);
  return filters.limit ? matches.slice(0, filters.limit) : matches;
}

/** Filter choices for a listing scope (department/category), before option filters apply. */
export async function listFacets(filters: Pick<ProductFilters, 'department' | 'categorySlug'>): Promise<Facets> {
  return facetsFor(scoped(filters));
}

export async function getProduct(slug: string): Promise<Product | null> {
  return products.find((p) => p.slug === slug && p.status === 'active') ?? null;
}
