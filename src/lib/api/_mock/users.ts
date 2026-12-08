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

/** Seed customer for local testing. Test-only credentials; never used outside the mock store. */
export const DEMO_CUSTOMER = {email: 'demo.customer@example.com', password: 'massimo-demo-2026', name: 'Demo Customer'};

export const findUserByEmail = (email: string) => [...users.values()].find((u) => u.email === email.toLowerCase());
