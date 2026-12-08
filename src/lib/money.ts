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

/** "₦41,500 · $25" from per-currency totals, or "—" when empty. */
export function moneyList(amounts: Partial<Record<Currency, number>>): string {
  return (Object.keys(locales) as Currency[]).filter((c) => amounts[c]).map((c) => formatMoney(amounts[c] as number, c)).join(' · ') || '—';
}
