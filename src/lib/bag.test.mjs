import assert from 'node:assert/strict';
import {test} from 'node:test';
import {addLine, bagCount} from './bag.ts';

const line = (variantId, quantity) => ({productId: 'p', variantId, quantity});

test('adding merges into an existing line', () => {
  const lines = addLine([line('a', 1)], line('a', 2), 5);
  assert.deepEqual(lines, [line('a', 3)]);
  assert.equal(bagCount(addLine(lines, line('b', 1), 5)), 4);
});

test('quantity is capped by stock and the per-line maximum', () => {
  assert.deepEqual(addLine([line('a', 2)], line('a', 5), 3), [line('a', 3)]);
  assert.deepEqual(addLine([], line('a', 50), 99), [line('a', 10)]);
  assert.deepEqual(addLine([], line('a', 1), 0), []);
});

import {removeLine, setLineQuantity, subtotal} from './bag.ts';

test('setting quantity clamps to stock and removes at zero', () => {
  assert.deepEqual(setLineQuantity([line('a', 1)], 'a', 7, 4), [line('a', 4)]);
  assert.deepEqual(setLineQuantity([line('a', 1), line('b', 1)], 'a', 0, 4), [line('b', 1)]);
  assert.deepEqual(removeLine([line('a', 1)], 'a'), []);
});

test('subtotal clamps to stock, skips sold out and flags missing prices', () => {
  const item = (variantId, quantity, stock, prices) => ({...line(variantId, quantity), stock, prices});
  const items = [item('a', 3, 2, {NGN: 1000, USD: 5}), item('b', 1, 0, {NGN: 9999}), item('c', 1, 5, {NGN: 500})];
  assert.deepEqual(subtotal(items, 'NGN'), {amount: 2500, isComplete: true});
  assert.deepEqual(subtotal(items, 'USD'), {amount: 10, isComplete: false});
});
