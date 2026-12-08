'use server';

import {z} from 'zod';
import {revalidatePath} from 'next/cache';
import {staffForAction} from '@/lib/session';
import {canTransition} from '@/lib/admin';
import {statusLabels} from '@/lib/account';
import type {OrderStatus} from '@/lib/types';
import {orders} from './_mock/orders';

export type AdminActionResult = {ok: true} | {ok: false; message: string};

const statusSchema = z.object({
  orderId: z.string().max(100),
  status: z.enum(['pending_payment', 'paid', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded']),
  note: z.string().trim().max(300).optional(),
});

/** Moves an order to its next status and records it on the customer's timeline. */
export async function updateOrderStatus(input: unknown): Promise<AdminActionResult> {
  const staff = await staffForAction();
  if (!staff) return {ok: false, message: 'Your session has ended. Sign in again.'};
  const parsed = statusSchema.safeParse(input);
  if (!parsed.success) return {ok: false, message: 'That status change isn’t valid.'};
  const order = orders.get(parsed.data.orderId);
  if (!order) return {ok: false, message: 'Order not found.'};
  const to = parsed.data.status as OrderStatus;
  if (!canTransition(order.status, to, staff.role)) {
    return {ok: false, message: `An order that is “${statusLabels[order.status]}” can’t move to “${statusLabels[to]}”${to === 'refunded' && staff.role !== 'owner' ? ' (refunds are owner-only)' : ''}.`};
  }
  if (to === 'shipped' && !order.tracking) return {ok: false, message: 'Add the courier and tracking number before marking it shipped.'};
  // shortcut: stock is not adjusted here; Phase 3 decrements on payment and restocks on cancel/refund in one transaction.
  order.status = to;
  order.events.push({status: to, at: new Date().toISOString(), note: parsed.data.note || undefined});
  revalidatePath('/admin', 'layout');
  return {ok: true};
}

const trackingSchema = z.object({
  orderId: z.string().max(100),
  carrier: z.string().trim().min(2, 'Enter the courier.').max(60),
  number: z.string().trim().min(3, 'Enter the tracking number.').max(80),
  url: z.union([z.literal(''), z.url({protocol: /^https$/}).max(500)]).optional(),
});

export async function setTracking(input: unknown): Promise<AdminActionResult> {
  if (!(await staffForAction())) return {ok: false, message: 'Your session has ended. Sign in again.'};
  const parsed = trackingSchema.safeParse(input);
  if (!parsed.success) return {ok: false, message: parsed.error.issues[0]?.message ?? 'Check the tracking details.'};
  const order = orders.get(parsed.data.orderId);
  if (!order) return {ok: false, message: 'Order not found.'};
  order.tracking = {carrier: parsed.data.carrier, number: parsed.data.number, url: parsed.data.url || undefined};
  revalidatePath('/admin', 'layout');
  return {ok: true};
}
