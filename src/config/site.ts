export const site = {
  name: 'Massimo Apparel',
  wordmark: 'MASSIMO',
  description: 'Clothing and jewelry, quietly made.',
  currencies: ['NGN', 'USD', 'GBP'] as const,
  defaultCurrency: 'NGN' as const,
};

export type Currency = (typeof site.currencies)[number];
