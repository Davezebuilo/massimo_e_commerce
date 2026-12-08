import {z} from 'zod';
import {site, type Currency} from '@/config/site';

// Owner-editable store settings. Defaults are the launch placeholders; the owner replaces them in /admin/settings.

export type Money = Record<Currency, number>; // minor units

export type ShippingRates = {
  lagosStandard: Money;
  lagosExpress: Money;
  nigeria: Money;
  international: Money;
  /** Lagos standard delivery is free when the merchandise subtotal reaches this. */
  lagosFreeOver: Money;
};

export type StoreSettings = {
  announcement: string;
  /** Currencies shoppers can choose; NGN is always on. */
  currencies: Currency[];
  shipping: ShippingRates;
  giftWrapFee: Money;
};

export const defaultSettings: StoreSettings = {
  announcement: 'Complimentary delivery in Lagos on orders over ₦150,000',
  currencies: [...site.currencies],
  shipping: {
    lagosStandard: {NGN: 3_500_00, USD: 5_00, GBP: 4_00},
    lagosExpress: {NGN: 7_000_00, USD: 10_00, GBP: 8_00},
    nigeria: {NGN: 6_000_00, USD: 8_00, GBP: 6_00},
    international: {NGN: 55_000_00, USD: 35_00, GBP: 28_00},
    lagosFreeOver: {NGN: 150_000_00, USD: 100_00, GBP: 80_00},
  },
  giftWrapFee: {NGN: 5_000_00, USD: 8_00, GBP: 6_00},
};

const amount = z.number().int().min(0).max(100_000_000_00);
const money = z.object(Object.fromEntries(site.currencies.map((c) => [c, amount])) as Record<Currency, typeof amount>);

export const settingsSchema = z.object({
  announcement: z.string().trim().max(140, 'Keep it under 140 characters.'),
  currencies: z
    .array(z.enum(site.currencies))
    .refine((list) => list.includes(site.defaultCurrency), 'Naira (NGN) must stay on.'),
  shipping: z.object({
    lagosStandard: money,
    lagosExpress: money,
    nigeria: money,
    international: money,
    lagosFreeOver: money,
  }),
  giftWrapFee: money,
});

/** Labels for the delivery rows in the settings form and the Shipping page. */
export const shippingRateLabels: Record<keyof ShippingRates, string> = {
  lagosStandard: 'Lagos · Standard',
  lagosExpress: 'Lagos · Same-day',
  nigeria: 'Rest of Nigeria · Standard',
  international: 'International express',
  lagosFreeOver: 'Free Lagos standard delivery over',
};
