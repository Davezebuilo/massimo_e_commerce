import {cookies} from 'next/headers';
import {redirect} from 'next/navigation';
import {connection} from 'next/server';
import {randomUUID} from 'node:crypto';
import type {Customer} from '@/lib/types';
import {hashPassword, newToken, tokenDigest} from '@/lib/password';
import {DEMO_CUSTOMER, findUserByEmail, sessions, users} from '@/lib/api/_mock/users';

export const SESSION_COOKIE = 'massimo_session';
const SESSION_DAYS = 30;

let seeded: Promise<void> | undefined;
/** Creates the demo customer once per server process. */
export function ensureSeeded() {
  return (seeded ??= (async () => {
    if (findUserByEmail(DEMO_CUSTOMER.email)) return;
    const id = randomUUID();
    users.set(id, {
      id,
      email: DEMO_CUSTOMER.email,
      name: DEMO_CUSTOMER.name,
      role: 'customer',
      createdAt: new Date().toISOString(),
      passwordHash: await hashPassword(DEMO_CUSTOMER.password),
      addresses: [],
    });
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
