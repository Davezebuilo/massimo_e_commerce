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
