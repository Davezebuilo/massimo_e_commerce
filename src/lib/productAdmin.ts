import {z} from 'zod';
import {site} from '@/config/site';

// Product editor rules shared by the admin form (client) and saveProduct (server).

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

/** Major units (₦85,000 or $129.99) to minor units, rounding away float noise. */
export const toMinor = (major: number) => Math.round(major * 100);
export const toMajor = (minor: number) => minor / 100;

export type OptionInput = {name: string; values: string[]};

/** Every combination of option values, e.g. Size × Colour; one empty combination when there are no options. */
export function combinations(options: OptionInput[]): Record<string, string>[] {
  return options
    .filter((o) => o.name && o.values.length)
    .reduce<Record<string, string>[]>((acc, o) => acc.flatMap((combo) => o.values.map((v) => ({...combo, [o.name]: v}))), [{}]);
}

/** Stable key for a combination, independent of object key order. */
export const comboKey = (values: Record<string, string>) =>
  Object.keys(values)
    .sort()
    .map((k) => `${k}=${values[k]}`)
    .join('|');

const money = z.number().int().min(0).max(1_000_000_000_00);
const text = (max: number) => z.string().trim().max(max);

export const productInputSchema = z
  .object({
    id: z.string().max(100).optional(),
    name: text(120).min(2, 'Give the product a name.'),
    slug: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, numbers and dashes.').max(80),
    department: z.enum(['clothing', 'jewelry']),
    categoryId: z.string().min(1, 'Choose a category.').max(100),
    description: text(600).min(10, 'Write a short description (at least 10 characters).'),
    details: text(4000).optional(),
    care: text(2000).optional(),
    status: z.enum(['draft', 'active', 'archived']),
    tags: z.array(text(30).min(1)).max(20),
    images: z
      .array(z.object({url: z.string().trim().regex(/^\/[\w./-]+$|^https:\/\/[^\s]+$/, 'Use a /path or an https:// link.').max(500), alt: text(200).min(1, 'Describe the image.'), optionValue: text(60).optional()}))
      .max(12),
    options: z
      .array(z.object({name: text(30).min(1), values: z.array(text(40).min(1)).min(1).max(30)}))
      .max(3),
    variants: z
      .array(
        z.object({
          optionValues: z.record(z.string(), z.string()),
          sku: text(60).min(1, 'Each version needs a SKU.'),
          stock: z.number().int().min(0).max(100_000),
          lowStockThreshold: z.number().int().min(0).max(1000),
          prices: z.object(Object.fromEntries(site.currencies.map((c) => [c, money])) as Record<(typeof site.currencies)[number], typeof money>),
        }),
      )
      .min(1, 'Offer at least one version.')
      .max(200),
  })
  .superRefine((p, ctx) => {
    if (p.status === 'active' && p.images.length === 0) ctx.addIssue({code: 'custom', path: ['images'], message: 'Add at least one image before publishing.'});
    const skus = p.variants.map((v) => v.sku.toLowerCase());
    if (new Set(skus).size !== skus.length) ctx.addIssue({code: 'custom', path: ['variants'], message: 'SKUs must be unique.'});
    const valid = new Set(combinations(p.options).map(comboKey));
    if (p.variants.some((v) => !valid.has(comboKey(v.optionValues)))) {
      ctx.addIssue({code: 'custom', path: ['variants'], message: 'A version doesn’t match the options. Refresh the versions.'});
    }
    if (p.status === 'active' && p.variants.some((v) => site.currencies.some((c) => v.prices[c] === 0))) {
      ctx.addIssue({code: 'custom', path: ['variants'], message: 'Set a price in every currency before publishing.'});
    }
  });

export type ProductInput = z.infer<typeof productInputSchema>;
