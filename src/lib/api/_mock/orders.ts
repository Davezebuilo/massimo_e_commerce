import type {Order} from '@/lib/types';

// shortcut: in-memory orders that reset on server restart; Phase 3 stores them in Postgres.
// Kept on globalThis so dev hot-reloads don't wipe orders mid-test.
const g = globalThis as unknown as {__massimoOrders?: Map<string, Order>; __massimoOrderSeq?: number};
export const orders = (g.__massimoOrders ??= new Map<string, Order>());

export function nextOrderNumber(): string {
  g.__massimoOrderSeq = (g.__massimoOrderSeq ?? 10000) + 1;
  return `MSM-${g.__massimoOrderSeq}`;
}
