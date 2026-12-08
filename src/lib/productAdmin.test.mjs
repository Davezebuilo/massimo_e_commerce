import assert from 'node:assert/strict';
import {test} from 'node:test';
import {combinations, comboKey, productInputSchema, slugify, toMinor} from './productAdmin.ts';

test('slugify makes clean URL slugs', () => {
  assert.equal(slugify('  Linen Column Dress — Ivory! '), 'linen-column-dress-ivory');
  assert.equal(slugify('Café Hoops'), 'cafe-hoops');
});

test('money converts without float noise', () => {
  assert.equal(toMinor(129.99), 12999);
  assert.equal(toMinor(0.1 + 0.2), 30);
  assert.equal(toMinor(85000), 8_500_000);
});

test('combinations multiply option values', () => {
  const combos = combinations([{name: 'Size', values: ['S', 'M']}, {name: 'Colour', values: ['Ivory', 'Black']}]);
  assert.equal(combos.length, 4);
  assert.deepEqual(combinations([]), [{}]);
  assert.equal(comboKey({b: '2', a: '1'}), comboKey({a: '1', b: '2'}));
});

const valid = {
  name: 'Test Ring', slug: 'test-ring', department: 'jewelry', categoryId: 'c-rings', description: 'A test ring for the shop.',
  status: 'active', tags: [], images: [{url: '/placeholder/ring.svg', alt: 'Ring'}],
  options: [{name: 'Size', values: ['6', '7']}],
  variants: [
    {optionValues: {Size: '6'}, sku: 'TR-6', stock: 3, lowStockThreshold: 2, prices: {NGN: 100, USD: 1, GBP: 1}},
    {optionValues: {Size: '7'}, sku: 'TR-7', stock: 0, lowStockThreshold: 2, prices: {NGN: 100, USD: 1, GBP: 1}},
  ],
};

test('product schema accepts a valid product', () => {
  assert.equal(productInputSchema.safeParse(valid).success, true);
});

test('product schema blocks unsafe or incomplete publishing', () => {
  const issues = (p) => productInputSchema.safeParse(p).error?.issues.map((i) => i.message) ?? [];
  assert.ok(issues({...valid, images: []}).some((m) => m.includes('image')));
  assert.ok(issues({...valid, variants: [valid.variants[0], {...valid.variants[1], sku: 'tr-6'}]}).some((m) => m.includes('unique')));
  assert.ok(issues({...valid, variants: [{...valid.variants[0], optionValues: {Size: '9'}}]}).some((m) => m.includes('match')));
  assert.ok(issues({...valid, variants: [{...valid.variants[0], prices: {NGN: 100, USD: 0, GBP: 1}}]}).some((m) => m.includes('every currency')));
  assert.ok(issues({...valid, images: [{url: 'javascript:alert(1)', alt: 'x'}]}).length > 0);
  // Drafts may be incomplete.
  assert.equal(productInputSchema.safeParse({...valid, status: 'draft', images: []}).success, true);
});
