import assert from 'node:assert/strict';
import {test} from 'node:test';
import {placeOrder} from './checkout.ts';
import {getOrder} from './orders.ts';

const base = {
  contact: {email: 'test.buyer@example.com', phone: '+234 800 000 0000'},
  address: {fullName: 'Test Buyer', line1: '1 Test Street', city: 'Lekki', country: 'NG', state: 'Lagos'},
  shippingOptionId: 'lagos-standard',
  gift: {wrap: true},
  currency: 'NGN',
  lines: [{productId: 'p-hoops', variantId: 'sh-g', quantity: 2}],
};

test('places an order priced from the catalog', async () => {
  const result = await placeOrder(base);
  assert.equal(result.ok, true);
  const order = await getOrder(result.orderId);
  // 2 × ₦38,000 + ₦3,500 delivery + ₦5,000 wrap
  assert.equal(order.total, 2 * 38_000_00 + 3_500_00 + 5_000_00);
  assert.equal(order.status, 'pending_payment');
});

test('rejects more than is in stock', async () => {
  const result = await placeOrder({...base, lines: [{productId: 'p-ring', variantId: 'osr-g-6', quantity: 5}]});
  assert.equal(result.ok, false);
});

test('rejects a delivery option that does not apply to the address', async () => {
  const result = await placeOrder({...base, shippingOptionId: 'lagos-express', address: {...base.address, state: 'Kano'}});
  assert.equal(result.ok, false);
  assert.ok(result.fields.shippingOptionId);
});

test('rejects unknown products and malformed input', async () => {
  assert.equal((await placeOrder({...base, lines: [{productId: 'p-x', variantId: 'nope', quantity: 1}]})).ok, false);
  assert.equal((await placeOrder({hello: 'world'})).ok, false);
  assert.equal(await getOrder('../../etc/passwd'), null);
});

import {findOrderByNumber} from './orders.ts';

test('guest lookup needs both number and email', async () => {
  const result = await placeOrder(base);
  const order = await getOrder(result.orderId);
  assert.equal((await findOrderByNumber(order.number.toLowerCase(), 'TEST.BUYER@example.com'))?.id, order.id);
  assert.equal(await findOrderByNumber(order.number, 'someone.else@example.com'), null);
  assert.deepEqual(order.events.map((e) => e.status), ['pending_payment']);
});
