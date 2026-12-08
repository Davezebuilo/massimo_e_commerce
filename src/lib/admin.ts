import type {Currency} from '@/config/site';
import type {Order, OrderStatus, Product} from '@/lib/types';

// Pure admin rules: dashboard figures and order status transitions. Tested; the backend keeps them.

const DAY = 86_400_000;
const isCounted = (o: Order) => o.status !== 'cancelled' && o.status !== 'refunded';

export type DashboardStats = {
  ordersToday: number;
  ordersWeek: number;
  /** Revenue over the last 7 days by currency, from orders that are not cancelled or refunded. */
  revenueWeek: Partial<Record<Currency, number>>;
  toFulfil: number;
  awaitingPayment: number;
  lowStock: {productId: string; productName: string; variantLabel: string; stock: number}[];
};

export function dashboardStats(orders: Order[], products: Product[], now: number): DashboardStats {
  const startOfDay = now - (now % DAY);
  const weekAgo = now - 7 * DAY;
  const recent = orders.filter((o) => isCounted(o) && Date.parse(o.createdAt) >= weekAgo);
  const revenueWeek: Partial<Record<Currency, number>> = {};
  for (const o of recent) revenueWeek[o.currency] = (revenueWeek[o.currency] ?? 0) + o.total;

  const lowStock = products
    .filter((p) => p.status === 'active')
    .flatMap((p) =>
      p.variants
        .filter((v) => v.stock <= v.lowStockThreshold)
        .map((v) => ({productId: p.id, productName: p.name, variantLabel: Object.values(v.optionValues).join(' · '), stock: v.stock})),
    )
    .sort((a, b) => a.stock - b.stock);

  return {
    ordersToday: recent.filter((o) => Date.parse(o.createdAt) >= startOfDay).length,
    ordersWeek: recent.length,
    revenueWeek,
    toFulfil: orders.filter((o) => o.status === 'paid' || o.status === 'processing').length,
    awaitingPayment: orders.filter((o) => o.status === 'pending_payment').length,
    lowStock,
  };
}

/** Allowed next statuses. Refunds are owner-only and handled by the caller's role check. */
const transitions: Record<OrderStatus, OrderStatus[]> = {
  pending_payment: ['paid', 'cancelled'],
  paid: ['processing', 'cancelled', 'refunded'],
  processing: ['shipped', 'cancelled', 'refunded'],
  shipped: ['delivered', 'refunded'],
  delivered: ['refunded'],
  cancelled: [],
  refunded: [],
};

export function nextStatuses(status: OrderStatus, role: 'staff' | 'owner'): OrderStatus[] {
  return transitions[status].filter((s) => role === 'owner' || s !== 'refunded');
}

export function canTransition(from: OrderStatus, to: OrderStatus, role: 'staff' | 'owner'): boolean {
  return nextStatuses(from, role).includes(to);
}

export type Role = 'customer' | 'staff' | 'owner';

/**
 * Why a role change isn't allowed, or null when it is. Only owners change roles; nobody changes
 * their own (no accidental lock-out), and the last owner can't be demoted.
 */
export function roleChangeError(
  actor: {id: string; role: Role},
  target: {id: string; role: Role},
  next: Role,
  ownerCount: number,
): string | null {
  if (actor.role !== 'owner') return 'Only the owner can change team access.';
  if (actor.id === target.id) return 'You can’t change your own access.';
  if (target.role === next) return null;
  if (target.role === 'owner' && next !== 'owner' && ownerCount <= 1) return 'The store needs at least one owner.';
  return null;
}

/**
 * Moves an item one place up (-1) or down (+1) among the items in the same group, leaving
 * other groups where they are, e.g. reorder clothing categories without touching jewelry ones.
 */
export function moveWithinGroup<T>(list: T[], index: number, direction: -1 | 1, sameGroup: (a: T, b: T) => boolean): T[] {
  const item = list[index];
  if (!item) return list;
  let j = index + direction;
  while (j >= 0 && j < list.length && !sameGroup(list[j], item)) j += direction;
  if (j < 0 || j >= list.length) return list;
  const next = [...list];
  [next[index], next[j]] = [next[j], next[index]];
  return next;
}
