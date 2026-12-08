import type {Currency} from '@/config/site';

const locales: Record<Currency, string> = {NGN: 'en-NG', USD: 'en-US', GBP: 'en-GB'};

/** Formats integer minor units, e.g. formatMoney(4800000, 'NGN') → "₦48,000". */
export function formatMoney(amount: number, currency: Currency): string {
  return new Intl.NumberFormat(locales[currency], {
    style: 'currency',
    currency,
    minimumFractionDigits: amount % 100 === 0 ? 0 : 2,
  }).format(amount / 100);
}
