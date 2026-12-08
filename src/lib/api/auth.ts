'use server';

import {randomUUID} from 'node:crypto';
import {
  profileSchema,
  resetPasswordSchema,
  resetRequestSchema,
  savedAddressSchema,
  signInSchema,
  signUpSchema,
  trackOrderSchema,
} from '@/lib/account';
import {fieldErrors} from '@/lib/checkout';
import {hashPassword, newToken, tokenDigest, verifyPassword} from '@/lib/password';
import {endSession, ensureSeeded, getCustomer, startSession} from '@/lib/session';
import {findUserByEmail, resetTokens, sessions, users} from './_mock/users';
import {findOrderByNumber} from './orders';

export type ActionResult = {ok: true; orderId?: string} | {ok: false; message: string; fields?: Record<string, string>};

const invalid = (error: import('zod').ZodError): ActionResult => ({ok: false, message: 'Please check the highlighted fields.', fields: fieldErrors(error)});

export async function signUp(input: unknown): Promise<ActionResult> {
  await ensureSeeded();
  const parsed = signUpSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const {name, email, password} = parsed.data;
  if (findUserByEmail(email)) {
    // shortcut: says so plainly; with email verification (Phase 3) this becomes "check your inbox" to avoid enumeration.
    return {ok: false, message: 'An account with this email already exists. Sign in instead.', fields: {email: 'Already registered.'}};
  }
  const id = randomUUID();
  users.set(id, {id, email, name, role: 'customer', createdAt: new Date().toISOString(), passwordHash: await hashPassword(password), addresses: []});
  await startSession(id);
  return {ok: true};
}

export async function signIn(input: unknown): Promise<ActionResult> {
  await ensureSeeded();
  const parsed = signInSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const user = findUserByEmail(parsed.data.email);
  // Same message whether the email or the password is wrong.
  const isValid = user ? await verifyPassword(parsed.data.password, user.passwordHash) : false;
  if (!user || !isValid) return {ok: false, message: 'Email or password is incorrect.'};
  await startSession(user.id);
  return {ok: true};
}

export async function signOut(): Promise<void> {
  await endSession();
}

/** Always succeeds, so the form can't be used to discover which emails have accounts. */
export async function requestPasswordReset(input: unknown): Promise<ActionResult> {
  await ensureSeeded();
  const parsed = resetRequestSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const user = findUserByEmail(parsed.data.email);
  if (user) {
    const {token, digest} = newToken();
    resetTokens.set(digest, {userId: user.id, expiresAt: Date.now() + 60 * 60_000});
    // shortcut: no email service yet, so the link is printed to the dev server log; Phase 3 sends it by email.
    if (process.env.NODE_ENV !== 'production') console.info(`[dev] Password reset link: /reset-password?token=${token}`);
  }
  return {ok: true};
}

export async function resetPassword(input: unknown): Promise<ActionResult> {
  const parsed = resetPasswordSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const digest = tokenDigest(parsed.data.token);
  const record = resetTokens.get(digest);
  resetTokens.delete(digest); // single use
  const user = record && record.expiresAt > Date.now() ? users.get(record.userId) : undefined;
  if (!user) return {ok: false, message: 'This reset link has expired or was already used. Request a new one.'};
  user.passwordHash = await hashPassword(parsed.data.password);
  // Sign out everywhere else, then sign in here.
  for (const [key, s] of sessions) if (s.userId === user.id) sessions.delete(key);
  await startSession(user.id);
  return {ok: true};
}

async function currentUser() {
  const customer = await getCustomer();
  return customer ? users.get(customer.id) : undefined;
}

export async function updateProfile(input: unknown): Promise<ActionResult> {
  const user = await currentUser();
  if (!user) return {ok: false, message: 'Please sign in again.'};
  const parsed = profileSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  user.name = parsed.data.name;
  user.phone = parsed.data.phone || undefined;
  return {ok: true};
}

export async function addAddress(input: unknown): Promise<ActionResult> {
  const user = await currentUser();
  if (!user) return {ok: false, message: 'Please sign in again.'};
  const parsed = savedAddressSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  if (user.addresses.length >= 10) return {ok: false, message: 'You can save up to 10 addresses.'};
  user.addresses.push({id: randomUUID(), ...parsed.data, isDefault: user.addresses.length === 0});
  return {ok: true};
}

export async function removeAddress(id: unknown): Promise<ActionResult> {
  const user = await currentUser();
  if (!user) return {ok: false, message: 'Please sign in again.'};
  const wasDefault = user.addresses.find((a) => a.id === id)?.isDefault;
  user.addresses = user.addresses.filter((a) => a.id !== id);
  if (wasDefault && user.addresses[0]) user.addresses[0].isDefault = true;
  return {ok: true};
}

export async function setDefaultAddress(id: unknown): Promise<ActionResult> {
  const user = await currentUser();
  if (!user) return {ok: false, message: 'Please sign in again.'};
  if (!user.addresses.some((a) => a.id === id)) return {ok: false, message: 'Address not found.'};
  user.addresses.forEach((a) => (a.isDefault = a.id === id));
  return {ok: true};
}

/** Guest order lookup. Returns the order id only when number and email both match. */
export async function trackOrder(input: unknown): Promise<ActionResult> {
  const parsed = trackOrderSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const order = await findOrderByNumber(parsed.data.number, parsed.data.email);
  if (!order) return {ok: false, message: 'We couldn’t find an order with that number and email.'};
  return {ok: true, orderId: order.id};
}
