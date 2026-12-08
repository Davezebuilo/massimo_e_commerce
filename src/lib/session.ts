import {cookies} from 'next/headers';
import {notFound, redirect} from 'next/navigation';
import {connection} from 'next/server';
import {randomUUID} from 'node:crypto';
import type {Customer} from '@/lib/types';
import {hashPassword, newToken, tokenDigest} from '@/lib/password';
import {SEED_ACCOUNTS, findUserByEmail, sessions, users} from '@/lib/api/_mock/users';

export const SESSION_COOKIE = 'massimo_session';
const SESSION_DAYS = 30;

let seeded: Promise<void> | undefined;
/** Creates the seed customer, owner and staff accounts once per server process. */
export function ensureSeeded() {
  return (seeded ??= (async () => {
    for (const account of SEED_ACCOUNTS) {
      if (findUserByEmail(account.email)) continue;
      const id = randomUUID();
      users.set(id, {
        id,
        email: account.email,
        name: account.name,
        role: account.role,
        createdAt: new Date().toISOString(),
        passwordHash: await hashPassword(account.password),
        addresses: [],
      });
    }
  })());
}

export async function startSession(userId: string) {
  const {token, digest} = newToken();
  const expiresAt = Date.now() + SESSION_DAYS * 86_400_000;
  sessions.set(digest, {userId, expiresAt});
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    expires: new Date(expiresAt),
  });
}

export async function endSession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) sessions.delete(tokenDigest(token));
  jar.delete(SESSION_COOKIE);
}

/** The signed-in customer, or null. Reads cookies, so call it inside a Suspense boundary. */
export async function getCustomer(): Promise<Customer | null> {
  await ensureSeeded();
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  await connection(); // the expiry check below reads the clock, which must happen per request
  const session = sessions.get(tokenDigest(token));
  if (!session || session.expiresAt < Date.now()) return null;
  const user = users.get(session.userId);
  if (!user) return null;
  // Return only public fields; the password hash and address book never leave this module.
  return {id: user.id, email: user.email, name: user.name, phone: user.phone, role: user.role, createdAt: user.createdAt};
}

export async function requireCustomer(next: string): Promise<Customer> {
  const customer = await getCustomer();
  if (!customer) redirect(`/login?next=${encodeURIComponent(next)}`);
  return customer;
}

export type StaffRole = 'staff' | 'owner';

/**
 * Admin pages: signed-out visitors go to sign in; signed-in customers get a 404 so the
 * admin area doesn't reveal itself. Pass ['owner'] for owner-only pages.
 */
export async function requireStaff(next: string, roles: StaffRole[] = ['staff', 'owner']): Promise<Customer & {role: StaffRole}> {
  const customer = await getCustomer();
  if (!customer) redirect(`/login?next=${encodeURIComponent(next)}`);
  if (!roles.includes(customer.role as StaffRole)) notFound();
  return customer as Customer & {role: StaffRole};
}

/** Admin server actions: the same check, returning null instead of redirecting. Every action must call it. */
export async function staffForAction(roles: StaffRole[] = ['staff', 'owner']): Promise<(Customer & {role: StaffRole}) | null> {
  const customer = await getCustomer();
  return customer && roles.includes(customer.role as StaffRole) ? (customer as Customer & {role: StaffRole}) : null;
}
