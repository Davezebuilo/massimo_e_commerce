import assert from 'node:assert/strict';
import {test} from 'node:test';
import {formatMoney} from './money.ts';

test('formats minor units without floats leaking', () => {
  assert.equal(formatMoney(4800000, 'NGN'), '₦48,000');
  assert.equal(formatMoney(12999, 'USD'), '$129.99');
  assert.equal(formatMoney(5000, 'GBP'), '£50');
});
