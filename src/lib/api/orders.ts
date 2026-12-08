import type {Order} from '@/lib/types';
import {orders} from './_mock/orders';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Orders are looked up by their unguessable id, so the confirmation link works for guests. */
export async function getOrder(id: string): Promise<Order | null> {
  return UUID.test(id) ? (orders.get(id) ?? null) : null;
}
