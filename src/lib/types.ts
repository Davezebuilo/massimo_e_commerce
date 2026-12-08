// Domain types shared by pages and the API layer. Phase 3 replaces these with
// Drizzle-inferred types of the same shape (see PLAN.md §4).
import type {Currency} from '@/config/site';

export type Department = 'clothing' | 'jewelry';

/** Integer minor units (kobo, cents) — never floats. */
export type Money = {amount: number; currency: Currency};

export type Category = {
  id: string;
  department: Department;
  name: string;
  slug: string;
  image?: string;
};

export type ProductImage = {url: string; alt: string; optionValue?: string};
export type ProductOption = {name: string; values: string[]};

export type Variant = {
  id: string;
  sku: string;
  optionValues: Record<string, string>;
  stock: number;
  lowStockThreshold: number;
  prices: Partial<Record<Currency, {amount: number; compareAtAmount?: number}>>;
};

export type Product = {
  id: string;
  department: Department;
  categoryId: string;
  name: string;
  slug: string;
  description: string;
  details?: string;
  care?: string;
  status: 'draft' | 'active' | 'archived';
  tags: string[];
  options: ProductOption[];
  images: ProductImage[];
  variants: Variant[];
};

export type ProductFilters = {
  department?: Department;
  categorySlug?: string;
  tag?: string;
  limit?: number;
  sort?: 'featured' | 'newest' | 'price-asc' | 'price-desc';
};

export type OrderStatus =
  | 'pending_payment'
  | 'paid'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled'
  | 'refunded';
