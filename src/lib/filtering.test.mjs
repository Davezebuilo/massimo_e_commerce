import assert from 'node:assert/strict';
import {test} from 'node:test';
import {applyFilters, facetsFor, filtersFromSearchParams} from './filtering.ts';

const variant = (optionValues, stock, ngn) => ({optionValues, stock, lowStockThreshold: 3, prices: {NGN: {amount: ngn}}});
const p = (id, options, variants, tags = []) => ({id, tags, options, variants});
const ring = p('ring', [{name: 'Finish', values: ['18k Gold', 'Sterling Silver']}, {name: 'Size', values: ['6', '7']}], [
  variant({Finish: '18k Gold', Size: '6'}, 5, 300),
  variant({Finish: 'Sterling Silver', Size: '7'}, 5, 300),
]);
const chain = p('chain', [{name: 'Finish', values: ['Sterling Silver']}], [variant({Finish: 'Sterling Silver'}, 0, 100)], ['new']);
const hoops = p('hoops', [{name: 'Finish', values: ['18k Gold']}], [variant({Finish: '18k Gold'}, 9, 200)]);
// In stock only in gold; its silver variant is sold out.
const mixed = p('mixed', [{name: 'Finish', values: ['18k Gold', 'Sterling Silver']}], [
  variant({Finish: '18k Gold'}, 4, 150),
  variant({Finish: 'Sterling Silver'}, 0, 120),
]);
const all = [ring, chain, hoops];
const ids = (list) => list.map((x) => x.id);

test('options: OR within a name, AND across names', () => {
  assert.deepEqual(ids(applyFilters(all, {options: {Finish: ['18k Gold']}})), ['ring', 'hoops']);
  assert.deepEqual(ids(applyFilters(all, {options: {Finish: ['18k Gold'], Size: ['6']}})), ['ring']);
  // Gold comes only in size 6, so gold + size 7 matches no single variant.
  assert.deepEqual(ids(applyFilters(all, {options: {Finish: ['18k Gold'], Size: ['7']}})), []);
  assert.deepEqual(ids(applyFilters(all, {options: {Finish: []}})), ['ring', 'chain', 'hoops']);
});

test('in-stock only drops sold-out products', () => {
  assert.deepEqual(ids(applyFilters(all, {inStockOnly: true})), ['ring', 'hoops']);
});

test('option and stock filters apply to the same variant', () => {
  assert.deepEqual(ids(applyFilters([mixed], {options: {Finish: ['Sterling Silver']}})), ['mixed']);
  assert.deepEqual(ids(applyFilters([mixed], {options: {Finish: ['Sterling Silver']}, inStockOnly: true})), []);
  assert.deepEqual(ids(applyFilters([mixed], {options: {Finish: ['18k Gold']}, inStockOnly: true})), ['mixed']);
});

test('sorting by price and newest', () => {
  assert.deepEqual(ids(applyFilters(all, {sort: 'price-asc', currency: 'NGN'})), ['chain', 'hoops', 'ring']);
  assert.deepEqual(ids(applyFilters(all, {sort: 'price-desc', currency: 'NGN'})), ['ring', 'hoops', 'chain']);
  assert.equal(applyFilters(all, {sort: 'newest'})[0].id, 'chain');
});

test('facets collect distinct values', () => {
  assert.deepEqual(facetsFor(all), {Finish: ['18k Gold', 'Sterling Silver'], Size: ['6', '7']});
});

test('search params are validated against facets', () => {
  const facets = facetsFor(all);
  const f = filtersFromSearchParams({finish: ['18k Gold', '<script>'], size: '9', instock: '1', sort: 'bogus'}, facets);
  assert.deepEqual(f, {options: {Finish: ['18k Gold']}, inStockOnly: true, sort: 'featured'});
});

import {matchesQuery, queryWords} from './filtering.ts';

test('search matches every word by prefix across fields', () => {
  const product = {
    name: 'Oval Signet Ring', description: 'A softly domed signet.', department: 'jewelry', tags: ['bestseller'],
    options: [{name: 'Finish', values: ['18k Gold', 'Sterling Silver']}],
  };
  const match = (q) => matchesQuery(product, 'Rings', queryWords(q));
  assert.equal(match('gold ring'), true);
  assert.equal(match('SIGNET'), true);
  assert.equal(match('jewel'), true);
  assert.equal(match('gold dress'), false);
  assert.equal(match('   '), false);
  assert.deepEqual(queryWords('Gold, rings!'), ['gold', 'rings']);
});
