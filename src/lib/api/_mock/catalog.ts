import type {Category, Product} from '@/lib/types';

// shortcut: in-memory fixtures; Phase 3 swaps catalog.ts to Drizzle queries.
export const categories: Category[] = [
  {id: 'c-dresses', department: 'clothing', name: 'Dresses', slug: 'dresses'},
  {id: 'c-tops', department: 'clothing', name: 'Tops', slug: 'tops'},
  {id: 'c-rings', department: 'jewelry', name: 'Rings', slug: 'rings'},
  {id: 'c-necklaces', department: 'jewelry', name: 'Necklaces', slug: 'necklaces'},
];

export const products: Product[] = [
  {
    id: 'p-1',
    department: 'clothing',
    categoryId: 'c-dresses',
    name: 'Linen Column Dress',
    slug: 'linen-column-dress',
    description: 'A floor-length column dress in washed linen.',
    care: 'Cold hand wash. Dry flat.',
    status: 'active',
    tags: ['new'],
    options: [
      {name: 'Size', values: ['XS', 'S', 'M', 'L']},
      {name: 'Colour', values: ['Ivory', 'Black']},
    ],
    images: [{url: '/placeholder/dress.jpg', alt: 'Linen column dress in ivory'}],
    variants: [
      {id: 'v-1', sku: 'LCD-IV-S', optionValues: {Size: 'S', Colour: 'Ivory'}, stock: 4, lowStockThreshold: 3,
        prices: {NGN: {amount: 8500000}, USD: {amount: 12900}, GBP: {amount: 10500}}},
      {id: 'v-2', sku: 'LCD-BK-M', optionValues: {Size: 'M', Colour: 'Black'}, stock: 2, lowStockThreshold: 3,
        prices: {NGN: {amount: 8500000}, USD: {amount: 12900}, GBP: {amount: 10500}}},
    ],
  },
  {
    id: 'p-2',
    department: 'jewelry',
    categoryId: 'c-necklaces',
    name: 'Fine Herringbone Chain',
    slug: 'fine-herringbone-chain',
    description: 'A flat herringbone chain that sits close to the collarbone.',
    care: 'Avoid water and perfume. Store in the pouch provided.',
    status: 'active',
    tags: ['bestseller'],
    options: [
      {name: 'Finish', values: ['18k Gold', 'Sterling Silver']},
      {name: 'Length', values: ['40cm', '45cm']},
    ],
    images: [
      {url: '/placeholder/chain-gold.jpg', alt: 'Herringbone chain in gold', optionValue: '18k Gold'},
      {url: '/placeholder/chain-silver.jpg', alt: 'Herringbone chain in silver', optionValue: 'Sterling Silver'},
    ],
    variants: [
      {id: 'v-3', sku: 'FHC-G-40', optionValues: {Finish: '18k Gold', Length: '40cm'}, stock: 10, lowStockThreshold: 3,
        prices: {NGN: {amount: 5600000}, USD: {amount: 8900}, GBP: {amount: 7200}}},
      {id: 'v-4', sku: 'FHC-S-45', optionValues: {Finish: 'Sterling Silver', Length: '45cm'}, stock: 0, lowStockThreshold: 3,
        prices: {NGN: {amount: 4800000}, USD: {amount: 7500}, GBP: {amount: 6100}}},
    ],
  },
];
