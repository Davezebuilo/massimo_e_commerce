import assert from 'node:assert/strict';
import {test} from 'node:test';
import {priceRange, stockStatus} from './product.ts';

const variant = (stock, ngn) => ({stock, lowStockThreshold: 3, prices: {NGN: {amount: ngn}}});
const product = (...variants) => ({variants, options: []});

test('priceRange returns the lowest price and flags ranges', () => {
  assert.deepEqual(priceRange(product(variant(5, 5000), variant(5, 4000)), 'NGN'), {amount: 4000, hasRange: true});
  assert.deepEqual(priceRange(product(variant(5, 5000)), 'NGN'), {amount: 5000, hasRange: false});
  assert.equal(priceRange(product(variant(5, 5000)), 'USD'), null);
});

test('stockStatus ignores sold-out variants', () => {
  assert.equal(stockStatus(product(variant(0, 1), variant(0, 1))), 'sold_out');
  assert.equal(stockStatus(product(variant(0, 1), variant(2, 1))), 'low_stock');
  assert.equal(stockStatus(product(variant(2, 1), variant(9, 1))), 'in_stock');
});
