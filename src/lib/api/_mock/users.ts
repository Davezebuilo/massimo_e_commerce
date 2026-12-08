import type {Customer, SavedAddress} from '@/lib/types';

// shortcut: in-memory accounts and sessions that reset on server restart; Phase 3 uses Better Auth + Postgres.
type UserRecord = Customer & {passwordHash: string; addresses: SavedAddress[]};
type SessionRecord = {userId: string; expiresAt: number};
type ResetRecord = {userId: string; expiresAt: number};

const g = globalThis as unknown as {
  __massimoUsers?: Map<string, UserRecord>;
  __massimoSessions?: Map<string, SessionRecord>;
  __massimoResets?: Map<string, ResetRecord>;
};

export const users = (g.__massimoUsers ??= new Map<string, UserRecord>());
export const sessions = (g.__massimoSessions ??= new Map<string, SessionRecord>());
export const resetTokens = (g.__massimoResets ??= new Map<string, ResetRecord>());

/** Seed accounts for local testing. Test-only credentials; never used outside the mock store. */
export const DEMO_CUSTOMER = {email: 'demo.customer@example.com', password: 'massimo-demo-2026', name: 'Demo Customer', role: 'customer'} as const;
export const DEMO_OWNER = {email: 'demo.owner@example.com', password: 'massimo-owner-2026', name: 'Demo Owner', role: 'owner'} as const;
export const DEMO_STAFF = {email: 'demo.staff@example.com', password: 'massimo-staff-2026', name: 'Demo Staff', role: 'staff'} as const;
export const SEED_ACCOUNTS = [DEMO_CUSTOMER, DEMO_OWNER, DEMO_STAFF];

export const findUserByEmail = (email: string) => [...users.values()].find((u) => u.email === email.toLowerCase());
