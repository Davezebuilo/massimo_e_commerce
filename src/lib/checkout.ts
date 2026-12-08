import {z} from 'zod';
import {site, type Currency} from '@/config/site';
import {countries, nigerianStates} from '@/config/regions';

// Shipping, gift and totals rules plus the checkout schema. Pure, so the client shows the same
// numbers the server charges; the server always recomputes from catalog prices.

type Money = Record<Currency, number>; // minor units

// shortcut: flat placeholder rates; replace with the owner's real rates (Settings in the admin) or a courier API.
const rates = {
  lagosStandard: {NGN: 3_500_00, USD: 5_00, GBP: 4_00},
  lagosExpress: {NGN: 7_000_00, USD: 10_00, GBP: 8_00},
  nigeria: {NGN: 6_000_00, USD: 8_00, GBP: 6_00},
  international: {NGN: 55_000_00, USD: 35_00, GBP: 28_00},
} satisfies Record<string, Money>;

/** Free Lagos standard delivery above this merchandise subtotal (matches the announcement bar). */
const lagosFreeOver: Money = {NGN: 150_000_00, USD: 100_00, GBP: 80_00};

export const giftWrapFee: Money = {NGN: 5_000_00, USD: 8_00, GBP: 6_00};
export const GIFT_MESSAGE_MAX = 200;

export type ShippingOption = {id: string; label: string; window: string; amount: number};

export function shippingOptions(country: string, state: string | undefined, currency: Currency, subtotal: number): ShippingOption[] {
  if (country !== 'NG') {
    return [{id: 'intl', label: 'International express', window: '5–10 working days', amount: rates.international[currency]}];
  }
  if (state === 'Lagos') {
    const isFree = subtotal >= lagosFreeOver[currency];
    return [
      {id: 'lagos-standard', label: 'Standard', window: '1–3 working days', amount: isFree ? 0 : rates.lagosStandard[currency]},
      {id: 'lagos-express', label: 'Same-day', window: 'Order by 12pm, delivered today', amount: rates.lagosExpress[currency]},
    ];
  }
  return [{id: 'ng-standard', label: 'Standard', window: '3–5 working days', amount: rates.nigeria[currency]}];
}

export type Totals = {subtotal: number; shipping: number; giftWrap: number; total: number};

export function orderTotals(subtotal: number, shipping: ShippingOption | undefined, wrap: boolean, currency: Currency): Totals {
  const shippingAmount = shipping?.amount ?? 0;
  const giftWrap = wrap ? giftWrapFee[currency] : 0;
  return {subtotal, shipping: shippingAmount, giftWrap, total: subtotal + shippingAmount + giftWrap};
}

const countryCodes = countries.map((c) => c.code) as [string, ...string[]];
const trimmed = (max: number) => z.string().trim().max(max);

export const contactSchema = z.object({
  email: z.email('Enter a valid email address.').max(254),
  phone: trimmed(30).regex(/^[+\d\s()-]{7,}$/, 'Enter a phone number the courier can call.'),
});

export const addressSchema = z
  .object({
    fullName: trimmed(100).min(2, 'Enter the recipient’s name.'),
    line1: trimmed(200).min(3, 'Enter a street address.'),
    line2: trimmed(200).optional(),
    city: trimmed(100).min(2, 'Enter a city.'),
    state: trimmed(100).optional(),
    postcode: trimmed(20).optional(),
    country: z.enum(countryCodes, 'Choose a country.'),
  })
  .superRefine((a, ctx) => {
    if (a.country === 'NG' && !nigerianStates.includes(a.state as (typeof nigerianStates)[number])) {
      ctx.addIssue({code: 'custom', path: ['state'], message: 'Choose a state.'});
    }
    if (a.country !== 'NG' && !a.postcode) {
      ctx.addIssue({code: 'custom', path: ['postcode'], message: 'Enter a postcode.'});
    }
  });

export const giftSchema = z.object({
  wrap: z.boolean(),
  message: trimmed(GIFT_MESSAGE_MAX).optional(),
});

export const checkoutSchema = z.object({
  contact: contactSchema,
  address: addressSchema,
  shippingOptionId: z.string().max(40),
  gift: giftSchema,
  currency: z.enum(site.currencies),
  lines: z
    .array(z.object({productId: z.string().max(100), variantId: z.string().max(100), quantity: z.number().int().min(1).max(10)}))
    .min(1)
    .max(50),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;

/** Field path ("address.city") → first message, for showing beside the field. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) out[issue.path.join('.')] ??= issue.message;
  return out;
}
