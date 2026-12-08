'use server';

import {randomUUID} from 'node:crypto';
import {checkoutSchema, fieldErrors, orderTotals, shippingOptions} from '@/lib/checkout';
import type {Order} from '@/lib/types';
import {resolveBag} from './bag';
import {nextOrderNumber, orders} from './_mock/orders';
import {getCustomer} from '@/lib/session';
import {getSettings} from './settings';

export type PlaceOrderResult =
  | {ok: true; orderId: string}
  | {ok: false; message: string; fields?: Record<string, string>};

/**
 * Validates the checkout, re-prices it from the catalog (never from the client), and records the order.
 * shortcut: payment is not connected; the order stays pending_payment until Paystack/Stripe land in Phase 3.
 */
export async function placeOrder(input: unknown): Promise<PlaceOrderResult> {
  const parsed = checkoutSchema.safeParse(input);
  if (!parsed.success) return {ok: false, message: 'Please check the highlighted details.', fields: fieldErrors(parsed.error)};
  const {contact, address, shippingOptionId, gift, currency, lines} = parsed.data;
  const settings = await getSettings();
  if (!settings.currencies.includes(currency)) return {ok: false, message: `We’re not taking payments in ${currency} right now. Switch currency in the footer.`};

  const items = await resolveBag(lines);
  if (items.length !== lines.length) return {ok: false, message: 'Some pieces in your bag are no longer available. Please review your bag.'};
  const unavailable = items.find((i) => i.stock < i.quantity || i.prices[currency] === undefined);
  if (unavailable) {
    return {ok: false, message: `${unavailable.name} (${unavailable.optionLabel}) is no longer available in that quantity. Please update your bag.`};
  }

  const subtotal = items.reduce((sum, i) => sum + (i.prices[currency] as number) * i.quantity, 0);
  const option = shippingOptions(address.country, address.state, currency, subtotal, settings.shipping).find((o) => o.id === shippingOptionId);
  if (!option) return {ok: false, message: 'That delivery option isn’t available for this address.', fields: {shippingOptionId: 'Choose a delivery option.'}};

  const totals = orderTotals(subtotal, option, gift.wrap, currency, settings.giftWrapFee);
  const customer = await getCustomer().catch(() => null); // no request scope in unit tests
  const createdAt = new Date().toISOString();
  const order: Order = {
    id: randomUUID(),
    number: nextOrderNumber(),
    email: contact.email,
    phone: contact.phone,
    currency,
    items: items.map((i) => ({
      productId: i.productId,
      variantId: i.variantId,
      name: i.name,
      slug: i.slug,
      optionLabel: i.optionLabel,
      image: i.image,
      unitPrice: i.prices[currency] as number,
      quantity: i.quantity,
    })),
    ...totals,
    address,
    shippingMethod: {id: option.id, label: option.label, window: option.window},
    gift: {wrap: gift.wrap, message: gift.message || undefined},
    status: 'pending_payment',
    events: [{status: 'pending_payment', at: createdAt}],
    customerId: customer?.id,
    createdAt,
  };
  orders.set(order.id, order);
  return {ok: true, orderId: order.id};
}
