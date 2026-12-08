import assert from 'node:assert/strict';
import {test} from 'node:test';
import {choose, defaultSelection, findVariant, isAvailable, selectableOptions} from './variants.ts';

const v = (id, optionValues, stock) => ({id, optionValues, stock});
const ring = {
  options: [{name: 'Finish', values: ['18k Gold', 'Sterling Silver']}, {name: 'Size', values: ['5', '6', '7']}],
  variants: [
    v('g6', {Finish: '18k Gold', Size: '6'}, 0),
    v('g7', {Finish: '18k Gold', Size: '7'}, 2),
    v('s6', {Finish: 'Sterling Silver', Size: '6'}, 4),
  ],
};

test('selectable options drop values no variant has', () => {
  assert.deepEqual(selectableOptions(ring), [
    {name: 'Finish', values: ['18k Gold', 'Sterling Silver']},
    {name: 'Size', values: ['6', '7']},
  ]);
});

test('default selection opens on an in-stock variant', () => {
  assert.deepEqual(defaultSelection(ring), {Finish: '18k Gold', Size: '7'});
});

test('a value is available when any in-stock variant has it', () => {
  assert.equal(isAvailable(ring, 'Finish', 'Sterling Silver'), true); // only in size 6, still reachable
  assert.equal(isAvailable(ring, 'Size', '6'), true); // gold 6 sold out, silver 6 in stock
  const allGold6Gone = {...ring, variants: ring.variants.filter((x) => x.id !== 's6')};
  assert.equal(isAvailable(allGold6Gone, 'Size', '6'), false);
});

test('choosing a value that breaks the combination moves to an in-stock variant', () => {
  const next = choose(ring, {Finish: '18k Gold', Size: '7'}, 'Finish', 'Sterling Silver');
  assert.deepEqual(next, {Finish: 'Sterling Silver', Size: '6'});
  assert.equal(findVariant(ring, next).id, 's6');
  // Gold 6 exists but is sold out, so size 6 moves to silver 6.
  assert.deepEqual(choose(ring, {Finish: '18k Gold', Size: '7'}, 'Size', '6'), {Finish: 'Sterling Silver', Size: '6'});
  // An in-stock exact match keeps the other choice.
  assert.deepEqual(choose(ring, {Finish: 'Sterling Silver', Size: '6'}, 'Finish', '18k Gold'), {Finish: '18k Gold', Size: '7'});
});
