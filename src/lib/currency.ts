import {site, type Currency} from '@/config/site';

export const CURRENCY_COOKIE = 'currency';

export function parseCurrency(value: string | undefined): Currency {
  return site.currencies.find((c) => c === value) ?? site.defaultCurrency;
}
