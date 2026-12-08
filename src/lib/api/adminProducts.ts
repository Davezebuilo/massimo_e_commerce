'use server';

import {randomUUID} from 'node:crypto';
import {readdir} from 'node:fs/promises';
import path from 'node:path';
import {revalidatePath} from 'next/cache';
import {z} from 'zod';
import {staffForAction} from '@/lib/session';
import {comboKey, productInputSchema} from '@/lib/productAdmin';
import {fieldErrors} from '@/lib/checkout';
import type {Product} from '@/lib/types';
import {categories, products} from './_mock/catalog';

export type SaveProductResult = {ok: true; id: string} | {ok: false; message: string; fields?: Record<string, string>};

// shortcut: edits live in server memory (reset on restart); Phase 3 writes to Postgres.
export async function saveProduct(input: unknown): Promise<SaveProductResult> {
  if (!(await staffForAction())) return {ok: false, message: 'Your session has ended. Sign in again.'};
  const parsed = productInputSchema.safeParse(input);
  if (!parsed.success) {
    const fields = fieldErrors(parsed.error);
    return {ok: false, message: Object.values(fields)[0] ?? 'Please check the highlighted fields.', fields};
  }
  const p = parsed.data;
  const existing = p.id ? products.find((x) => x.id === p.id) : undefined;
  if (p.id && !existing) return {ok: false, message: 'This product no longer exists.'};
  if (products.some((x) => x.slug === p.slug && x.id !== p.id)) return {ok: false, message: 'Another product already uses this URL.', fields: {slug: 'Already in use.'}};
  const category = categories.find((c) => c.id === p.categoryId);
  if (!category || category.department !== p.department) return {ok: false, message: 'Choose a category in this section.', fields: {categoryId: 'Choose a category in this section.'}};

  // Keep variant ids for unchanged combinations so bags and orders keep pointing at them.
  const oldIds = new Map(existing?.variants.map((v) => [comboKey(v.optionValues), v.id]));
  const product: Product = {
    id: existing?.id ?? `p-${randomUUID().slice(0, 8)}`,
    department: p.department,
    categoryId: p.categoryId,
    name: p.name,
    slug: p.slug,
    description: p.description,
    details: p.details || undefined,
    care: p.care || undefined,
    status: p.status,
    tags: p.tags,
    options: p.options,
    images: p.images.map((i) => ({url: i.url, alt: i.alt, optionValue: i.optionValue || undefined})),
    variants: p.variants.map((v) => ({
      id: oldIds.get(comboKey(v.optionValues)) ?? `v-${randomUUID().slice(0, 8)}`,
      sku: v.sku,
      optionValues: v.optionValues,
      stock: v.stock,
      lowStockThreshold: v.lowStockThreshold,
      prices: Object.fromEntries(Object.entries(v.prices).map(([c, amount]) => [c, {amount}])),
    })),
  };
  if (existing) products.splice(products.indexOf(existing), 1, product);
  else products.unshift(product);

  // Statically built storefront pages (landing, product pages) pick up the change.
  revalidatePath('/', 'layout');
  return {ok: true, id: product.id};
}

/** Images already in the project, offered as quick picks until uploads (R2) exist. */
export async function listProjectImages(): Promise<string[]> {
  if (!(await staffForAction())) return [];
  const dir = path.join(process.cwd(), 'public', 'placeholder');
  const files = await readdir(dir).catch(() => []);
  return files.filter((f) => /\.(svg|jpe?g|png|webp)$/i.test(f)).map((f) => `/placeholder/${f}`);
}

const stockSchema = z.object({variantId: z.string().max(100), stock: z.number().int().min(0).max(100_000)});

/** Inline stock edit from the Inventory page. */
export async function setVariantStock(input: unknown): Promise<{ok: true} | {ok: false; message: string}> {
  if (!(await staffForAction())) return {ok: false, message: 'Your session has ended. Sign in again.'};
  const parsed = stockSchema.safeParse(input);
  if (!parsed.success) return {ok: false, message: 'Stock must be a whole number of 0 or more.'};
  const variant = products.flatMap((p) => p.variants).find((v) => v.id === parsed.data.variantId);
  if (!variant) return {ok: false, message: 'That version no longer exists.'};
  variant.stock = parsed.data.stock;
  revalidatePath('/', 'layout');
  return {ok: true};
}
