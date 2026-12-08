import type {Category, Product, Variant} from '@/lib/types';

// shortcut: in-memory fixtures; Phase 3 swaps catalog.ts to Drizzle queries.

export const categories: Category[] = [
  {id: 'c-dresses', department: 'clothing', name: 'Dresses', slug: 'dresses'},
  {id: 'c-tops', department: 'clothing', name: 'Tops & Shirts', slug: 'tops'},
  {id: 'c-trousers', department: 'clothing', name: 'Trousers', slug: 'trousers'},
  {id: 'c-skirts', department: 'clothing', name: 'Skirts', slug: 'skirts'},
  {id: 'c-outerwear', department: 'clothing', name: 'Coats & Jackets', slug: 'outerwear'},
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
  url: `/images/${name}.jpg`,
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
  {
    id: 'p-slip', department: 'clothing', categoryId: 'c-dresses',
    name: 'Bias-Cut Silk Slip Dress', slug: 'bias-cut-silk-slip-dress',
    description: 'A midi slip dress in sandwashed silk, cut on the bias to move with you.',
    care: 'Dry clean only.', status: 'active', tags: ['new'],
    options: [{name: 'Size', values: ['XS', 'S', 'M', 'L']}, {name: 'Colour', values: ['Burgundy', 'Champagne']}],
    images: [
      img('slip-burgundy', 'Silk slip dress in burgundy', 'Burgundy'),
      img('slip-champagne', 'Silk slip dress in champagne', 'Champagne'),
    ],
    variants: [
      v('bsd-bu-s', {Size: 'S', Colour: 'Burgundy'}, 5, [120000, 185, 150]),
      v('bsd-bu-m', {Size: 'M', Colour: 'Burgundy'}, 3, [120000, 185, 150]),
      v('bsd-ch-s', {Size: 'S', Colour: 'Champagne'}, 4, [120000, 185, 150]),
    ],
  },
  {
    id: 'p-coat', department: 'clothing', categoryId: 'c-outerwear',
    name: 'Belted Wrap Coat', slug: 'belted-wrap-coat',
    description: 'A long double-faced wool coat with a dropped shoulder and a tie belt.',
    care: 'Dry clean only.', status: 'active', tags: ['new', 'bestseller'],
    options: [{name: 'Size', values: ['S', 'M', 'L']}, {name: 'Colour', values: ['Camel']}],
    images: [img('coat', 'Belted wrap coat in camel', 'Camel')],
    variants: [
      v('bwc-ca-s', {Size: 'S', Colour: 'Camel'}, 3, [240000, 365, 295]),
      v('bwc-ca-m', {Size: 'M', Colour: 'Camel'}, 2, [240000, 365, 295]),
    ],
  },
  {
    id: 'p-blazer', department: 'clothing', categoryId: 'c-outerwear',
    name: 'Tailored Blazer', slug: 'tailored-blazer',
    description: 'A single-breasted blazer with soft shoulders and a nipped waist.',
    status: 'active', tags: ['bestseller'],
    options: [{name: 'Size', values: ['6', '8', '10', '12']}, {name: 'Colour', values: ['Black', 'Ivory']}],
    images: [
      img('blazer-black', 'Tailored blazer in black', 'Black'),
      img('blazer-ivory', 'Tailored blazer in ivory', 'Ivory'),
    ],
    variants: [
      v('tbl-bk-8', {Size: '8', Colour: 'Black'}, 6, [145000, 220, 180]),
      v('tbl-bk-10', {Size: '10', Colour: 'Black'}, 4, [145000, 220, 180]),
      v('tbl-iv-8', {Size: '8', Colour: 'Ivory'}, 2, [145000, 220, 180]),
    ],
  },
  {
    id: 'p-skirt', department: 'clothing', categoryId: 'c-skirts',
    name: 'Pleated Midi Skirt', slug: 'pleated-midi-skirt',
    description: 'A sunray-pleated midi skirt on a high, flat waistband.',
    status: 'active', tags: ['new'],
    options: [{name: 'Size', values: ['XS', 'S', 'M', 'L']}, {name: 'Colour', values: ['Emerald']}],
    images: [img('skirt', 'Pleated midi skirt in emerald', 'Emerald')],
    variants: [
      v('pms-em-s', {Size: 'S', Colour: 'Emerald'}, 8, [78000, 119, 96]),
      v('pms-em-m', {Size: 'M', Colour: 'Emerald'}, 5, [78000, 119, 96]),
    ],
  },
  {
    id: 'p-satin', department: 'clothing', categoryId: 'c-tops',
    name: 'Satin Shirt', slug: 'satin-shirt',
    description: 'A fluid satin shirt with a soft collar, made to tuck or wear loose.',
    status: 'active', tags: ['new', 'bestseller'],
    options: [{name: 'Size', values: ['S', 'M', 'L']}, {name: 'Colour', values: ['Emerald']}],
    images: [img('blouse', 'Satin shirt in emerald', 'Emerald')],
    variants: [v('sts-em-s', {Size: 'S', Colour: 'Emerald'}, 9, [65000, 99, 80]), v('sts-em-m', {Size: 'M', Colour: 'Emerald'}, 6, [65000, 99, 80])],
  },
  {
    id: 'p-cardigan', department: 'clothing', categoryId: 'c-tops',
    name: 'Cashmere Cardigan', slug: 'cashmere-cardigan',
    description: 'A fine-gauge cashmere cardigan with mother-of-pearl buttons.',
    care: 'Cold hand wash. Dry flat.', status: 'active', tags: ['bestseller'],
    options: [{name: 'Size', values: ['S', 'M', 'L']}, {name: 'Colour', values: ['Taupe']}],
    images: [img('cardigan', 'Cashmere cardigan in taupe', 'Taupe')],
    variants: [v('cc-ta-s', {Size: 'S', Colour: 'Taupe'}, 7, [98000, 150, 120]), v('cc-ta-m', {Size: 'M', Colour: 'Taupe'}, 4, [98000, 150, 120])],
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
  {
    id: 'p-cuff', department: 'jewelry', categoryId: 'c-bracelets',
    name: 'Molten Cuff', slug: 'molten-cuff',
    description: 'A sculptural open cuff with a fluid, poured-metal shape.',
    status: 'active', tags: ['new', 'bestseller'],
    options: [{name: 'Finish', values: ['18k Gold']}],
    images: [img('cuff', 'Molten cuff bracelet in gold', '18k Gold')],
    variants: [v('mc-g', {Finish: '18k Gold'}, 8, [88000, 135, 110])],
  },
  {
    id: 'p-huggies', department: 'jewelry', categoryId: 'c-earrings',
    name: 'Pavé Huggies', slug: 'pave-huggies',
    description: 'Small hinged hoops set with a row of white stones.',
    status: 'active', tags: ['bestseller'],
    options: [{name: 'Finish', values: ['18k Gold', 'Sterling Silver']}],
    images: [img('huggies', 'Pavé huggie earrings', 'Sterling Silver')],
    variants: [v('ph-g', {Finish: '18k Gold'}, 10, [52000, 79, 64]), v('ph-s', {Finish: 'Sterling Silver'}, 12, [36000, 55, 45])],
  },
  {
    id: 'p-riviera', department: 'jewelry', categoryId: 'c-necklaces',
    name: 'Riviera Necklace', slug: 'riviera-necklace',
    description: 'A line of graduated round stones that sits at the base of the neck. For evenings that matter.',
    care: 'Store flat in the box provided.', status: 'active', tags: ['new'],
    options: [{name: 'Finish', values: ['Sterling Silver']}],
    images: [img('riviera', 'Riviera necklace with round stones', 'Sterling Silver')],
    variants: [v('rn-s', {Finish: 'Sterling Silver'}, 2, [210000, 320, 260])],
  },
  {
    id: 'p-emerald', department: 'jewelry', categoryId: 'c-rings',
    name: 'Emerald Halo Ring', slug: 'emerald-halo-ring',
    description: 'An oval green stone framed by a halo of small white stones.',
    status: 'active', tags: ['new', 'bestseller'],
    options: [{name: 'Finish', values: ['18k Gold']}, {name: 'Size', values: ['5', '6', '7', '8']}],
    images: [img('emerald-ring', 'Emerald halo ring in gold', '18k Gold')],
    variants: [v('ehr-g-6', {Finish: '18k Gold', Size: '6'}, 3, [165000, 250, 205]), v('ehr-g-7', {Finish: '18k Gold', Size: '7'}, 2, [165000, 250, 205])],
  },
  {
    id: 'p-pearl-drops', department: 'jewelry', categoryId: 'c-earrings',
    name: 'Baroque Pearl Drops', slug: 'baroque-pearl-drops',
    description: 'Freshwater baroque pearls hung from a sculpted top.',
    status: 'active', tags: ['new'],
    options: [{name: 'Finish', values: ['18k Gold']}],
    images: [img('pearl-drops', 'Baroque pearl drop earrings in gold', '18k Gold')],
    variants: [v('bpd-g', {Finish: '18k Gold'}, 6, [62000, 95, 78])],
  },
  {
    id: 'p-pearl-strand', department: 'jewelry', categoryId: 'c-necklaces',
    name: 'Pearl Strand Necklace', slug: 'pearl-strand-necklace',
    description: 'Hand-knotted freshwater pearls on silk, closed with a small clasp.',
    status: 'active', tags: ['bestseller'],
    options: [{name: 'Finish', values: ['18k Gold', 'Sterling Silver']}, {name: 'Length', values: ['42cm', '50cm']}],
    images: [img('pearl-strand', 'Pearl strand necklace')],
    variants: [
      v('psn-g-42', {Finish: '18k Gold', Length: '42cm'}, 4, [95000, 145, 118]),
      v('psn-s-50', {Finish: 'Sterling Silver', Length: '50cm'}, 5, [78000, 119, 96]),
    ],
  },
];

import type {Collection} from '@/lib/types';

export const collections: Collection[] = [
  {
    id: 'col-new', slug: 'new', name: 'New arrivals', image: '/images/hero.jpg', tag: 'new',
    description: 'The latest pieces in clothing and jewelry.',
  },
  {
    id: 'col-best', slug: 'bestsellers', name: 'Bestsellers', image: '/images/dept-jewelry.jpg', tag: 'bestseller',
    description: 'The pieces our customers come back for.',
  },
  {
    id: 'col-holiday', slug: 'holiday-edit', name: 'The Holiday Edit', image: '/images/editorial.jpg',
    productIds: ['p-slip', 'p-satin', 'p-riviera', 'p-pearl-drops', 'p-emerald', 'p-chain', 'p-hoops', 'p-tennis'],
    description: 'Evening dressing and a little sparkle for the season. Chosen by the studio.',
  },
];
