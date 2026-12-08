import {z} from 'zod';
import {addressSchema} from '@/lib/checkout';

// Account schemas and helpers shared by forms (client) and server actions.

export const PASSWORD_MIN = 10;

const email = z.email('Enter a valid email address.').max(254).transform((e) => e.toLowerCase());

export const signUpSchema = z.object({
  name: z.string().trim().min(2, 'Enter your name.').max(100),
  email,
  password: z.string().min(PASSWORD_MIN, `Use at least ${PASSWORD_MIN} characters.`).max(200),
});

export const signInSchema = z.object({
  email,
  password: z.string().min(1, 'Enter your password.').max(200),
});

export const resetRequestSchema = z.object({email});

export const resetPasswordSchema = z.object({
  token: z.string().min(20).max(200),
  password: signUpSchema.shape.password,
});

export const profileSchema = z.object({
  name: signUpSchema.shape.name,
  phone: z.string().trim().max(30).regex(/^$|^[+\d\s()-]{7,}$/, 'Enter a valid phone number.'),
});

export const savedAddressSchema = addressSchema;

export const trackOrderSchema = z.object({
  number: z.string().trim().toUpperCase().regex(/^MSM-\d{4,8}$/, 'Order numbers look like MSM-10001.'),
  email,
});

/** Only same-site relative paths, so ?next= can't send people to another site. */
export function safeNext(next: string | null | undefined, fallback = '/account'): string {
  if (!next || !next.startsWith('/') || next.startsWith('//') || next.startsWith('/\\')) return fallback;
  return next;
}

/** The steps a customer sees; cancelled and refunded orders show their own state instead. */
export const trackingSteps = [
  {status: 'pending_payment', label: 'Order placed'},
  {status: 'paid', label: 'Payment confirmed'},
  {status: 'processing', label: 'Being prepared'},
  {status: 'shipped', label: 'Shipped'},
  {status: 'delivered', label: 'Delivered'},
] as const;

export function trackingStepIndex(status: string): number {
  return trackingSteps.findIndex((s) => s.status === status);
}

export const statusLabels: Record<string, string> = {
  pending_payment: 'Awaiting payment',
  paid: 'Payment confirmed',
  processing: 'Being prepared',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
  refunded: 'Refunded',
};

/** e.g. "8 Dec 2026". Formats a stored timestamp, so it is stable between server and client. */
export const formatDate = (iso: string) =>
  new Intl.DateTimeFormat('en-GB', {day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Africa/Lagos'}).format(new Date(iso));
