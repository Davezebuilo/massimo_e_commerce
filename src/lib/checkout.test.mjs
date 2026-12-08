import assert from 'node:assert/strict';
import {test} from 'node:test';
import {addressSchema, checkoutSchema, orderTotals, shippingOptions} from './checkout.ts';

test('Lagos gets free standard delivery over the threshold', () => {
  const [under] = shippingOptions('NG', 'Lagos', 'NGN', 100_000_00);
  const [over, express] = shippingOptions('NG', 'Lagos', 'NGN', 150_000_00);
  assert.equal(under.amount, 3_500_00);
  assert.equal(over.amount, 0);
  assert.equal(express.amount, 7_000_00);
});

test('rest of Nigeria and international rates', () => {
  assert.deepEqual(shippingOptions('NG', 'Kano', 'NGN', 1).map((o) => o.id), ['ng-standard']);
  assert.equal(shippingOptions('GB', undefined, 'GBP', 1)[0].amount, 28_00);
});

test('totals add shipping and gift wrap', () => {
  const ship = {id: 'x', label: '', window: '', amount: 500};
  assert.deepEqual(orderTotals(10_000, ship, true, 'USD'), {subtotal: 10_000, shipping: 500, giftWrap: 800, total: 11_300});
  assert.equal(orderTotals(10_000, undefined, false, 'USD').total, 10_000);
});

test('address rules differ for Nigeria and abroad', () => {
  const base = {fullName: 'Ada Obi', line1: '12 Admiralty Way', city: 'Lekki'};
  assert.equal(addressSchema.safeParse({...base, country: 'NG', state: 'Lagos'}).success, true);
  assert.equal(addressSchema.safeParse({...base, country: 'NG', state: 'Atlantis'}).success, false);
  assert.equal(addressSchema.safeParse({...base, country: 'GB'}).success, false); // postcode required
  assert.equal(addressSchema.safeParse({...base, country: 'GB', postcode: 'SW1A 1AA'}).success, true);
});

test('checkout rejects tampered lines and currencies', () => {
  const valid = {
    contact: {email: 'ada@example.com', phone: '+234 801 234 5678'},
    address: {fullName: 'Ada Obi', line1: '12 Admiralty Way', city: 'Lekki', country: 'NG', state: 'Lagos'},
    shippingOptionId: 'lagos-standard',
    gift: {wrap: false},
    currency: 'NGN',
    lines: [{productId: 'p', variantId: 'v', quantity: 1}],
  };
  assert.equal(checkoutSchema.safeParse(valid).success, true);
  assert.equal(checkoutSchema.safeParse({...valid, currency: 'BTC'}).success, false);
  assert.equal(checkoutSchema.safeParse({...valid, lines: [{productId: 'p', variantId: 'v', quantity: 0}]}).success, false);
  assert.equal(checkoutSchema.safeParse({...valid, lines: []}).success, false);
});
