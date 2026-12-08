import assert from 'node:assert/strict';
import {test} from 'node:test';
import {canTransition, dashboardStats, nextStatuses} from './admin.ts';

const now = Date.parse('2026-12-08T15:00:00Z');
const order = (status, hoursAgo, total, currency = 'NGN') => ({status, total, currency, createdAt: new Date(now - hoursAgo * 3_600_000).toISOString()});

test('dashboard counts recent orders and revenue by currency, excluding cancelled', () => {
  const orders = [order('paid', 1, 1000), order('processing', 30, 2000), order('cancelled', 2, 9999), order('pending_payment', 3, 500, 'USD'), order('delivered', 24 * 10, 7777)];
  const s = dashboardStats(orders, [], now);
  assert.equal(s.ordersToday, 2); // paid 1h ago, pending 3h ago
  assert.equal(s.ordersWeek, 3);
  assert.deepEqual(s.revenueWeek, {NGN: 3000, USD: 500});
  assert.equal(s.toFulfil, 2);
  assert.equal(s.awaitingPayment, 1);
});

test('low stock lists active variants at or under their threshold, lowest first', () => {
  const v = (stock, optionValues) => ({stock, lowStockThreshold: 3, optionValues});
  const products = [
    {id: 'a', name: 'Ring', status: 'active', variants: [v(2, {Size: '6'}), v(9, {Size: '7'}), v(0, {Size: '8'})]},
    {id: 'b', name: 'Draft', status: 'draft', variants: [v(0, {})]},
  ];
  const low = dashboardStats([], products, now).lowStock;
  assert.deepEqual(low.map((l) => [l.variantLabel, l.stock]), [['8', 0], ['6', 2]]);
});

test('order transitions follow the lifecycle and keep refunds for owners', () => {
  assert.equal(canTransition('pending_payment', 'paid', 'staff'), true);
  assert.equal(canTransition('pending_payment', 'shipped', 'staff'), false);
  assert.equal(canTransition('shipped', 'refunded', 'staff'), false);
  assert.equal(canTransition('shipped', 'refunded', 'owner'), true);
  assert.deepEqual(nextStatuses('cancelled', 'owner'), []);
});
