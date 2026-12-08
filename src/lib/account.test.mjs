import assert from 'node:assert/strict';
import {test} from 'node:test';
import {safeNext, signUpSchema, trackOrderSchema, trackingStepIndex} from './account.ts';
import {hashPassword, verifyPassword, newToken, tokenDigest} from './password.ts';

test('safeNext only allows same-site paths', () => {
  assert.equal(safeNext('/account/orders'), '/account/orders');
  assert.equal(safeNext('https://evil.example'), '/account');
  assert.equal(safeNext('//evil.example'), '/account');
  assert.equal(safeNext('/\\evil.example'), '/account');
  assert.equal(safeNext(null), '/account');
});

test('passwords hash with a salt and verify', async () => {
  const a = await hashPassword('correct horse battery');
  const b = await hashPassword('correct horse battery');
  assert.notEqual(a, b);
  assert.equal(await verifyPassword('correct horse battery', a), true);
  assert.equal(await verifyPassword('wrong', a), false);
  assert.equal(await verifyPassword('x', 'garbage'), false);
});

test('tokens are stored by digest', () => {
  const {token, digest} = newToken();
  assert.equal(tokenDigest(token), digest);
  assert.notEqual(token, digest);
});

test('schemas normalise and validate', () => {
  assert.equal(signUpSchema.safeParse({name: 'Ada', email: 'A@B.CO', password: 'short'}).success, false);
  assert.equal(signUpSchema.parse({name: 'Ada', email: 'A@B.CO', password: 'long enough pw'}).email, 'a@b.co');
  assert.equal(trackOrderSchema.parse({number: ' msm-10001 ', email: 'a@b.co'}).number, 'MSM-10001');
  assert.equal(trackOrderSchema.safeParse({number: '10001', email: 'a@b.co'}).success, false);
});

test('tracking steps follow order status', () => {
  assert.equal(trackingStepIndex('pending_payment'), 0);
  assert.equal(trackingStepIndex('shipped'), 3);
  assert.equal(trackingStepIndex('cancelled'), -1);
});
