// Admin reads. Pages call these after requireStaff(); Phase 3 swaps them for SQL.
import {connection} from 'next/server';
import type {Order, Product} from '@/lib/types';
import {dashboardStats} from '@/lib/admin';
import {products, categories} from './_mock/catalog';
import {orders} from './_mock/orders';

/** All products, any status (the storefront API only returns active ones). */
export async function adminListProducts(): Promise<Product[]> {
  return products;
}

export async function adminGetProduct(id: string): Promise<Product | null> {
  return products.find((p) => p.id === id) ?? null;
}

export async function adminListCategories() {
  return categories;
}

export async function adminListOrders(): Promise<Order[]> {
  return [...orders.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function adminGetOrder(id: string): Promise<Order | null> {
  return orders.get(id) ?? null;
}

/** Dashboard figures as of this request. */
export async function adminDashboard() {
  await connection(); // "today" and "this week" depend on the request time
  const [allOrders, allProducts] = await Promise.all([adminListOrders(), adminListProducts()]);
  return {orders: allOrders, stats: dashboardStats(allOrders, allProducts, Date.now())};
}

import {users} from './_mock/users';
import type {Customer} from '@/lib/types';

/** People with admin access. */
export async function adminListTeam(): Promise<Customer[]> {
  return [...users.values()]
    .filter((u) => u.role !== 'customer')
    .map((u) => ({id: u.id, email: u.email, name: u.name, role: u.role, createdAt: u.createdAt}))
    .sort((a, b) => (a.role === b.role ? a.name.localeCompare(b.name) : a.role === 'owner' ? -1 : 1));
}

import {collections} from './_mock/catalog';
import type {Collection} from '@/lib/types';

export async function adminListCollections(): Promise<Collection[]> {
  return collections;
}

export async function adminGetCollection(id: string): Promise<Collection | null> {
  return collections.find((c) => c.id === id) ?? null;
}

import type {Currency} from '@/config/site';
import type {SavedAddress} from '@/lib/types';

export type CustomerSummary = Customer & {orderCount: number; spent: Partial<Record<Currency, number>>; lastOrderAt?: string};

/** Customer accounts with order totals (cancelled and refunded orders excluded from spend). */
export async function adminListCustomers(): Promise<CustomerSummary[]> {
  const allOrders = await adminListOrders();
  return [...users.values()]
    .filter((u) => u.role === 'customer')
    .map((u) => {
      const own = allOrders.filter((o) => o.customerId === u.id);
      const spent: Partial<Record<Currency, number>> = {};
      for (const o of own) if (o.status !== 'cancelled' && o.status !== 'refunded') spent[o.currency] = (spent[o.currency] ?? 0) + o.total;
      return {id: u.id, email: u.email, name: u.name, phone: u.phone, role: u.role, createdAt: u.createdAt, orderCount: own.length, spent, lastOrderAt: own[0]?.createdAt};
    })
    .sort((a, b) => (b.lastOrderAt ?? b.createdAt).localeCompare(a.lastOrderAt ?? a.createdAt));
}

export async function adminGetCustomer(id: string): Promise<{customer: CustomerSummary; addresses: SavedAddress[]; orders: Order[]} | null> {
  const customer = (await adminListCustomers()).find((c) => c.id === id);
  if (!customer) return null;
  const allOrders = await adminListOrders();
  return {customer, addresses: users.get(id)?.addresses ?? [], orders: allOrders.filter((o) => o.customerId === id)};
}
