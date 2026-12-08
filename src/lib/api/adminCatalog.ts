'use server';

import {randomUUID} from 'node:crypto';
import {z} from 'zod';
import {revalidatePath} from 'next/cache';
import {staffForAction} from '@/lib/session';
import {moveWithinGroup} from '@/lib/admin';
import {categories, collections, products} from './_mock/catalog';

// shortcut: categories and collections live in server memory (reset on restart); Phase 3 stores them in Postgres.

export type CatalogResult = {ok: true; id?: string} | {ok: false; message: string};

const slug = z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, numbers and dashes.').max(60);
const done = (id?: string): CatalogResult => {
  revalidatePath('/', 'layout'); // header mega-menus, listings and collection pages
  return {ok: true, id};
};
const denied: CatalogResult = {ok: false, message: 'Your session has ended. Sign in again.'};

const categorySchema = z.object({
  id: z.string().max(100).optional(),
  department: z.enum(['clothing', 'jewelry']),
  name: z.string().trim().min(2, 'Enter a name.').max(40),
  slug,
});

export async function saveCategory(input: unknown): Promise<CatalogResult> {
  if (!(await staffForAction())) return denied;
  const parsed = categorySchema.safeParse(input);
  if (!parsed.success) return {ok: false, message: parsed.error.issues[0]?.message ?? 'Check the category.'};
  const c = parsed.data;
  if (categories.some((x) => x.department === c.department && x.slug === c.slug && x.id !== c.id)) {
    return {ok: false, message: 'Another category in this section uses that URL.'};
  }
  const existing = c.id ? categories.find((x) => x.id === c.id) : undefined;
  if (c.id && !existing) return {ok: false, message: 'Category not found.'};
  if (existing) {
    if (existing.department !== c.department) return {ok: false, message: 'Categories can’t move between sections.'};
    existing.name = c.name;
    existing.slug = c.slug;
    return done(existing.id);
  }
  const id = `c-${randomUUID().slice(0, 8)}`;
  categories.push({id, department: c.department, name: c.name, slug: c.slug});
  return done(id);
}

export async function moveCategory(input: unknown): Promise<CatalogResult> {
  if (!(await staffForAction())) return denied;
  const parsed = z.object({id: z.string().max(100), direction: z.union([z.literal(-1), z.literal(1)])}).safeParse(input);
  if (!parsed.success) return {ok: false, message: 'Invalid move.'};
  const index = categories.findIndex((c) => c.id === parsed.data.id);
  if (index < 0) return {ok: false, message: 'Category not found.'};
  const next = moveWithinGroup(categories, index, parsed.data.direction, (a, b) => a.department === b.department);
  categories.splice(0, categories.length, ...next);
  return done();
}

export async function deleteCategory(id: unknown): Promise<CatalogResult> {
  if (!(await staffForAction())) return denied;
  const index = categories.findIndex((c) => c.id === id);
  if (index < 0) return {ok: false, message: 'Category not found.'};
  const used = products.filter((p) => p.categoryId === id).length;
  if (used) return {ok: false, message: `${used} ${used === 1 ? 'product uses' : 'products use'} this category. Move them first.`};
  categories.splice(index, 1);
  return done();
}

const collectionSchema = z
  .object({
    id: z.string().max(100).optional(),
    name: z.string().trim().min(2, 'Enter a name.').max(60),
    slug,
    description: z.string().trim().min(5, 'Add a short description.').max(300),
    image: z.string().trim().regex(/^\/[\w./-]+$|^https:\/\/[^\s]+$/, 'Use a /path or an https:// link.').max(500),
    mode: z.enum(['tag', 'manual']),
    tag: z.string().trim().max(30).optional(),
    productIds: z.array(z.string().max(100)).max(100).optional(),
  })
  .superRefine((c, ctx) => {
    if (c.mode === 'tag' && !c.tag) ctx.addIssue({code: 'custom', path: ['tag'], message: 'Enter the tag that adds products.'});
    if (c.mode === 'manual' && !c.productIds?.length) ctx.addIssue({code: 'custom', path: ['productIds'], message: 'Pick at least one product.'});
  });

export async function saveCollection(input: unknown): Promise<CatalogResult> {
  if (!(await staffForAction())) return denied;
  const parsed = collectionSchema.safeParse(input);
  if (!parsed.success) return {ok: false, message: parsed.error.issues[0]?.message ?? 'Check the collection.'};
  const c = parsed.data;
  if (collections.some((x) => x.slug === c.slug && x.id !== c.id)) return {ok: false, message: 'Another collection uses that URL.'};
  const known = new Set(products.map((p) => p.id));
  const membership = c.mode === 'tag' ? {tag: c.tag, productIds: undefined} : {tag: undefined, productIds: (c.productIds ?? []).filter((id) => known.has(id))};
  const existing = c.id ? collections.find((x) => x.id === c.id) : undefined;
  if (c.id && !existing) return {ok: false, message: 'Collection not found.'};
  if (existing) {
    Object.assign(existing, {name: c.name, slug: c.slug, description: c.description, image: c.image, ...membership});
    return done(existing.id);
  }
  const id = `col-${randomUUID().slice(0, 8)}`;
  collections.push({id, name: c.name, slug: c.slug, description: c.description, image: c.image, ...membership});
  return done(id);
}

export async function deleteCollection(id: unknown): Promise<CatalogResult> {
  if (!(await staffForAction())) return denied;
  const index = collections.findIndex((c) => c.id === id);
  if (index < 0) return {ok: false, message: 'Collection not found.'};
  collections.splice(index, 1);
  return done();
}
