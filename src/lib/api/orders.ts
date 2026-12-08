import type {Order} from '@/lib/types';
import {orders} from './_mock/orders';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Orders are looked up by their unguessable id, so the confirmation link works for guests. */
export async function getOrder(id: string): Promise<Order | null> {
  return UUID.test(id) ? (orders.get(id) ?? null) : null;
}

export async function listOrdersForCustomer(customerId: string): Promise<Order[]> {
  return [...orders.values()].filter((o) => o.customerId === customerId).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/** Only returns the order when it belongs to this customer. */
export async function getOrderForCustomer(customerId: string, id: string): Promise<Order | null> {
  const order = await getOrder(id);
  return order?.customerId === customerId ? order : null;
}

/** Guest tracking: both the number and the email must match, so numbers alone reveal nothing. */
export async function findOrderByNumber(number: string, email: string): Promise<Order | null> {
  const n = number.trim().toUpperCase();
  const e = email.trim().toLowerCase();
  return [...orders.values()].find((o) => o.number === n && o.email.toLowerCase() === e) ?? null;
}
