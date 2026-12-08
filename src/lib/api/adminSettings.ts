'use server';

import {randomUUID} from 'node:crypto';
import {z} from 'zod';
import {revalidatePath} from 'next/cache';
import {staffForAction} from '@/lib/session';
import {settingsSchema} from '@/lib/settings';
import {roleChangeError, type Role} from '@/lib/admin';
import {hashPassword, newToken} from '@/lib/password';
import {findUserByEmail, resetTokens, users} from './_mock/users';
import {settingsStore} from './_mock/settings';

export type SettingsResult = {ok: true; message?: string} | {ok: false; message: string};

export async function saveSettings(input: unknown): Promise<SettingsResult> {
  if (!(await staffForAction(['owner']))) return {ok: false, message: 'Only the owner can change settings.'};
  const parsed = settingsSchema.safeParse(input);
  if (!parsed.success) return {ok: false, message: parsed.error.issues[0]?.message ?? 'Check the settings.'};
  settingsStore.set(parsed.data);
  revalidatePath('/', 'layout'); // announcement, currencies and the Shipping page are prerendered
  return {ok: true};
}

const inviteSchema = z.object({
  name: z.string().trim().min(2, 'Enter their name.').max(100),
  email: z.email('Enter a valid email.').max(254).transform((e) => e.toLowerCase()),
  role: z.enum(['staff', 'owner']),
});

/**
 * Gives someone admin access. An existing customer account is promoted; otherwise an account is created
 * with an unusable password and a one-time link to set one.
 */
export async function inviteTeamMember(input: unknown): Promise<SettingsResult> {
  if (!(await staffForAction(['owner']))) return {ok: false, message: 'Only the owner can invite people.'};
  const parsed = inviteSchema.safeParse(input);
  if (!parsed.success) return {ok: false, message: parsed.error.issues[0]?.message ?? 'Check the details.'};
  const {name, email, role} = parsed.data;
  const existing = findUserByEmail(email);
  if (existing && existing.role !== 'customer') return {ok: false, message: `${email} is already on the team.`};

  let userId = existing?.id;
  if (existing) existing.role = role;
  else {
    userId = randomUUID();
    users.set(userId, {
      id: userId,
      email,
      name,
      role,
      createdAt: new Date().toISOString(),
      passwordHash: await hashPassword(newToken().token), // random, never shown: they set their own via the link
      addresses: [],
    });
  }
  const {token, digest} = newToken();
  resetTokens.set(digest, {userId: userId as string, expiresAt: Date.now() + 7 * 86_400_000});
  // shortcut: no email service yet, so the invite link is printed to the dev server log.
  if (process.env.NODE_ENV !== 'production') console.info(`[dev] Team invite link for ${email}: /reset-password?token=${token}`);
  revalidatePath('/admin/settings');
  return {ok: true, message: existing ? `${name} now has ${role} access.` : `Invite created for ${email}. They’ll set a password from the link.`};
}

export async function changeTeamRole(input: unknown): Promise<SettingsResult> {
  const actor = await staffForAction(['owner']);
  if (!actor) return {ok: false, message: 'Only the owner can change team access.'};
  const parsed = z.object({userId: z.string().max(100), role: z.enum(['customer', 'staff', 'owner'])}).safeParse(input);
  if (!parsed.success) return {ok: false, message: 'That change isn’t valid.'};
  const target = users.get(parsed.data.userId);
  if (!target) return {ok: false, message: 'Person not found.'};
  const owners = [...users.values()].filter((u) => u.role === 'owner').length;
  const error = roleChangeError(actor, target, parsed.data.role as Role, owners);
  if (error) return {ok: false, message: error};
  target.role = parsed.data.role;
  revalidatePath('/admin/settings');
  return {ok: true};
}
