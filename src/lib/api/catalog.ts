// The only place pages get catalog data from. Signatures are the backend contract (PLAN.md §5).
import type {Category, Department, Product, ProductFilters} from '@/lib/types';
import {categories, products} from './_mock/catalog';

export async function listCategories(department: Department): Promise<Category[]> {
  return categories.filter((c) => c.department === department);
}

export async function listProducts(filters: ProductFilters = {}): Promise<Product[]> {
  const category = filters.categorySlug
    ? categories.find((c) => c.slug === filters.categorySlug)
    : undefined;
  return products.filter(
    (p) =>
      p.status === 'active' &&
      (!filters.department || p.department === filters.department) &&
      (!filters.categorySlug || p.categoryId === category?.id),
  );
}

export async function getProduct(slug: string): Promise<Product | null> {
  return products.find((p) => p.slug === slug && p.status === 'active') ?? null;
}
