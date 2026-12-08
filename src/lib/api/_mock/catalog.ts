import type {Category, Product, Variant} from '@/lib/types';

// shortcut: in-memory fixtures; Phase 3 swaps catalog.ts to Drizzle queries.

export const categories: Category[] = [
  {id: 'c-dresses', department: 'clothing', name: 'Dresses', slug: 'dresses'},
  {id: 'c-tops', department: 'clothing', name: 'Tops & Shirts', slug: 'tops'},
  {id: 'c-trousers', department: 'clothing', name: 'Trousers', slug: 'trousers'},
  {id: 'c-necklaces', department: 'jewelry', name: 'Necklaces', slug: 'necklaces'},
  {id: 'c-rings', department: 'jewelry', name: 'Rings', slug: 'rings'},
  {id: 'c-earrings', department: 'jewelry', name: 'Earrings', slug: 'earrings'},
  {id: 'c-bracelets', department: 'jewelry', name: 'Bracelets', slug: 'bracelets'},
];

/** Prices in major units for readability here; stored as minor units. */
function v(
  id: string,
  optionValues: Record<string, string>,
  stock: number,
  [ngn, usd, gbp]: [number, number, number],
): Variant {
  return {
    id,
    sku: id.toUpperCase(),
    optionValues,
    stock,
    lowStockThreshold: 3,
    prices: {NGN: {amount: ngn * 100}, USD: {amount: usd * 100}, GBP: {amount: gbp * 100}},
  };
}

const img = (name: string, alt: string, optionValue?: string) => ({
  url: `/placeholder/${name}.svg`,
  alt,
  optionValue,
});

export const products: Product[] = [
  // ── Clothing ──
  {
    id: 'p-dress', department: 'clothing', categoryId: 'c-dresses',
    name: 'Linen Column Dress', slug: 'linen-column-dress',
    description: 'A floor-length column dress in washed linen.',
    care: 'Cold hand wash. Dry flat.', status: 'active', tags: ['new'],
    options: [{name: 'Size', values: ['XS', 'S', 'M', 'L']}, {name: 'Colour', values: ['Ivory', 'Black']}],
    images: [img('dress', 'Linen column dress in ivory')],
    variants: [
      v('lcd-iv-s', {Size: 'S', Colour: 'Ivory'}, 4, [85000, 129, 105]),
      v('lcd-bk-m', {Size: 'M', Colour: 'Black'}, 2, [85000, 129, 105]),
    ],
  },
  {
    id: 'p-shirt', department: 'clothing', categoryId: 'c-tops',
    name: 'Oversized Poplin Shirt', slug: 'oversized-poplin-shirt',
    description: 'Crisp cotton poplin with a dropped shoulder.',
    status: 'active', tags: ['new', 'bestseller'],
    options: [{name: 'Size', values: ['S', 'M', 'L']}],
    images: [img('shirt', 'Oversized poplin shirt in white')],
    variants: [
      v('ops-s', {Size: 'S'}, 12, [52000, 79, 64]),
      v('ops-m', {Size: 'M'}, 9, [52000, 79, 64]),
    ],
  },
  {
    id: 'p-trouser', department: 'clothing', categoryId: 'c-trousers',
    name: 'Wide Pleated Trouser', slug: 'wide-pleated-trouser',
    description: 'High-rise wool-blend trouser with a single pleat.',
    status: 'active', tags: ['new'],
    options: [{name: 'Size', values: ['6', '8', '10', '12']}],
    images: [img('trouser', 'Wide pleated trouser in black')],
    variants: [v('wpt-8', {Size: '8'}, 0, [68000, 105, 85]), v('wpt-10', {Size: '10'}, 0, [68000, 105, 85])],
  },
  {
    id: 'p-knit', department: 'clothing', categoryId: 'c-tops',
    name: 'Fine Knit Top', slug: 'fine-knit-top',
    description: 'A close-fitting top in fine merino.',
    status: 'active', tags: ['bestseller'],
    options: [{name: 'Size', values: ['S', 'M', 'L']}],
    images: [img('knit', 'Fine knit top in oat')],
    variants: [v('fkt-s', {Size: 'S'}, 7, [45000, 69, 56])],
  },
  // ── Jewelry ──
  {
    id: 'p-chain', department: 'jewelry', categoryId: 'c-necklaces',
    name: 'Fine Herringbone Chain', slug: 'fine-herringbone-chain',
    description: 'A flat herringbone chain that sits close to the collarbone.',
    care: 'Avoid water and perfume. Store in the pouch provided.', status: 'active', tags: ['bestseller', 'new'],
    options: [{name: 'Finish', values: ['18k Gold', 'Sterling Silver']}, {name: 'Length', values: ['40cm', '45cm']}],
    images: [
      img('chain-gold', 'Herringbone chain in gold', '18k Gold'),
      img('chain-silver', 'Herringbone chain in silver', 'Sterling Silver'),
    ],
    variants: [
      v('fhc-g-40', {Finish: '18k Gold', Length: '40cm'}, 10, [56000, 89, 72]),
      v('fhc-s-45', {Finish: 'Sterling Silver', Length: '45cm'}, 0, [48000, 75, 61]),
    ],
  },
  {
    id: 'p-ring', department: 'jewelry', categoryId: 'c-rings',
    name: 'Oval Signet Ring', slug: 'oval-signet-ring',
    description: 'A softly domed oval signet, made to be engraved.',
    status: 'active', tags: ['bestseller'],
    options: [{name: 'Finish', values: ['18k Gold', 'Sterling Silver']}, {name: 'Size', values: ['5', '6', '7', '8']}],
    images: [img('ring', 'Oval signet ring in gold', '18k Gold')],
    variants: [
      v('osr-g-6', {Finish: '18k Gold', Size: '6'}, 2, [64000, 99, 80]),
      v('osr-s-7', {Finish: 'Sterling Silver', Size: '7'}, 5, [41000, 65, 52]),
    ],
  },
  {
    id: 'p-hoops', department: 'jewelry', categoryId: 'c-earrings',
    name: 'Sculpted Hoops', slug: 'sculpted-hoops',
    description: 'Lightweight hoops with a hand-sculpted surface.',
    status: 'active', tags: ['new'],
    options: [{name: 'Finish', values: ['18k Gold']}],
    images: [img('hoops', 'Sculpted hoop earrings in gold', '18k Gold')],
    variants: [v('sh-g', {Finish: '18k Gold'}, 14, [38000, 59, 48])],
  },
  {
    id: 'p-tennis', department: 'jewelry', categoryId: 'c-bracelets',
    name: 'Classic Tennis Bracelet', slug: 'classic-tennis-bracelet',
    description: 'A line of round-cut stones set in sterling silver.',
    status: 'active', tags: ['bestseller'],
    options: [{name: 'Finish', values: ['Sterling Silver', '18k Gold']}],
    images: [img('tennis', 'Tennis bracelet in silver', 'Sterling Silver')],
    variants: [
      v('ctb-s', {Finish: 'Sterling Silver'}, 3, [41000, 65, 52]),
      v('ctb-g', {Finish: '18k Gold'}, 6, [72000, 115, 92]),
    ],
  },
];

import type {Collection} from '@/lib/types';

export const collections: Collection[] = [
  {
    id: 'col-new', slug: 'new', name: 'New arrivals', image: '/placeholder/hero.svg', tag: 'new',
    description: 'The latest pieces in clothing and jewelry.',
  },
  {
    id: 'col-best', slug: 'bestsellers', name: 'Bestsellers', image: '/placeholder/dept-jewelry.svg', tag: 'bestseller',
    description: 'The pieces our customers come back for.',
  },
  {
    id: 'col-holiday', slug: 'holiday-edit', name: 'The Holiday Edit', image: '/placeholder/editorial.svg',
    productIds: ['p-dress', 'p-chain', 'p-hoops', 'p-tennis'],
    description: 'Linen, gold and a little sparkle for the season. Chosen by the studio.',
  },
];
