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

export const sortOptions = ['featured', 'newest', 'price-asc', 'price-desc'] as const;
export type SortOption = (typeof sortOptions)[number];

export type ProductFilters = {
  department?: Department;
  categorySlug?: string;
  tag?: string;
  /** Explicit product list, e.g. a curated collection. */
  productIds?: string[];
  /** Free-text search; every word must match. */
  query?: string;
  limit?: number;
  /** Option name → accepted values, e.g. {Size: ['S', 'M'], Finish: ['18k Gold']}. OR within, AND across. */
  options?: Record<string, string[]>;
  inStockOnly?: boolean;
  sort?: SortOption;
  /** Currency that price sorting uses. */
  currency?: Currency;
};

/** The part of a listing that defines which products are in it (before option filters). */
export type ProductScope = Pick<ProductFilters, 'department' | 'categorySlug' | 'tag' | 'productIds' | 'query'>;

export type Collection = {
  id: string;
  slug: string;
  name: string;
  description: string;
  image: string;
  /** Membership: a tag (automatic) or a hand-picked list. */
  tag?: string;
  productIds?: string[];
};

/** Filterable option values available in a listing, e.g. {Size: ['S', 'M'], Finish: [...]} */
export type Facets = Record<string, string[]>;

export type OrderStatus =
  | 'pending_payment'
  | 'paid'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled'
  | 'refunded';

export type OrderItem = {
  productId: string;
  variantId: string;
  name: string;
  slug: string;
  optionLabel: string;
  image?: {url: string; alt: string};
  unitPrice: number;
  quantity: number;
};

export type Order = {
  /** Unguessable id used in the confirmation URL. */
  id: string;
  /** Human-facing number, e.g. MSM-10001. */
  number: string;
  email: string;
  phone: string;
  currency: Currency;
  items: OrderItem[];
  subtotal: number;
  shipping: number;
  giftWrap: number;
  total: number;
  address: {fullName: string; line1: string; line2?: string; city: string; state?: string; postcode?: string; country: string};
  shippingMethod: {id: string; label: string; window: string};
  gift: {wrap: boolean; message?: string};
  status: OrderStatus;
  /** Status history, oldest first; drives the tracking timeline. */
  events: OrderEvent[];
  tracking?: {carrier: string; number: string; url?: string};
  /** Set when a signed-in customer placed the order. Guest orders are found by number + email. */
  customerId?: string;
  createdAt: string;
};

export type Customer = {
  id: string;
  email: string;
  name: string;
  phone?: string;
  role: 'customer' | 'staff' | 'owner';
  createdAt: string;
};

export type SavedAddress = {
  id: string;
  fullName: string;
  line1: string;
  line2?: string;
  city: string;
  state?: string;
  postcode?: string;
  country: string;
  phone?: string;
  isDefault: boolean;
};

export type OrderEvent = {status: OrderStatus; at: string; note?: string};
