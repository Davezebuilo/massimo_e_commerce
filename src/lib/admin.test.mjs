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

import {roleChangeError} from './admin.ts';

test('role changes need an owner, never touch yourself, and keep one owner', () => {
  const owner = {id: 'o', role: 'owner'};
  const staff = {id: 's', role: 'staff'};
  assert.equal(roleChangeError(owner, staff, 'customer', 1), null);
  assert.equal(roleChangeError(owner, staff, 'owner', 1), null);
  assert.match(roleChangeError(staff, owner, 'customer', 2), /Only the owner/);
  assert.match(roleChangeError(owner, owner, 'staff', 2), /your own/);
  assert.match(roleChangeError(owner, {id: 'o2', role: 'owner'}, 'staff', 1), /at least one owner/);
  assert.equal(roleChangeError(owner, {id: 'o2', role: 'owner'}, 'staff', 2), null);
});

import {moveWithinGroup} from './admin.ts';

test('moving a category skips other departments and stops at the edges', () => {
  const list = [{id: 'c1', d: 'c'}, {id: 'j1', d: 'j'}, {id: 'c2', d: 'c'}, {id: 'j2', d: 'j'}];
  const same = (a, b) => a.d === b.d;
  const ids = (l) => l.map((x) => x.id).join(',');
  assert.equal(ids(moveWithinGroup(list, 2, -1, same)), 'c2,j1,c1,j2');
  assert.equal(ids(moveWithinGroup(list, 0, -1, same)), 'c1,j1,c2,j2');
  assert.equal(ids(moveWithinGroup(list, 3, 1, same)), 'c1,j1,c2,j2');
});
