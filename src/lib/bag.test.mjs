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
