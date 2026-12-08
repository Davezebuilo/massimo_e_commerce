'use client';

import {useState, useTransition} from 'react';
import {useRouter} from 'next/navigation';
import {VStack, HStack, StackItem} from '@astryxdesign/core/Stack';
import {Grid} from '@astryxdesign/core/Grid';
import {Card} from '@astryxdesign/core/Card';
import {Heading} from '@astryxdesign/core/Heading';
import {Text} from '@astryxdesign/core/Text';
import {Button} from '@astryxdesign/core/Button';
import {Banner} from '@astryxdesign/core/Banner';
import {TextInput} from '@astryxdesign/core/TextInput';
import {List, ListItem} from '@astryxdesign/core/List';
import {useToast} from '@astryxdesign/core/Toast';
import type {Category, Collection, Department, Product} from '@/lib/types';
import {slugify} from '@/lib/productAdmin';
import {deleteCategory, moveCategory, saveCategory} from '@/lib/api/adminCatalog';

type Props = {categories: Category[]; collections: Collection[]; products: Product[]};
type Result = {ok: boolean; message?: string};

function CategoryRow({category, count, isFirst, isLast, run}: {category: Category; count: number; isFirst: boolean; isLast: boolean; run: (a: () => Promise<Result>, done: string) => void}) {
  const [name, setName] = useState(category.name);
  const changed = name.trim() !== category.name;
  return (
    <HStack gap={2} align="center" wrap="wrap">
      <StackItem size="fill">
        <TextInput label={`Name of ${category.name}`} isLabelHidden size="sm" value={name} onChange={setName} description={`/${category.department}/${category.slug} · ${count} ${count === 1 ? 'product' : 'products'}`} />
      </StackItem>
      {changed && <Button label="Save" size="sm" variant="primary" onClick={() => run(() => saveCategory({...category, name, slug: slugify(name)}), 'Category renamed')} />}
      <Button label="Move up" size="sm" variant="ghost" isDisabled={isFirst} onClick={() => run(() => moveCategory({id: category.id, direction: -1}), 'Order updated')} />
      <Button label="Move down" size="sm" variant="ghost" isDisabled={isLast} onClick={() => run(() => moveCategory({id: category.id, direction: 1}), 'Order updated')} />
      <Button label="Delete" size="sm" variant="ghost" onClick={() => run(() => deleteCategory(category.id), 'Category deleted')} />
    </HStack>
  );
}

export function CategoryManager({categories, collections, products}: Props) {
  const router = useRouter();
  const showToast = useToast();
  const [, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [newName, setNewName] = useState<Record<Department, string>>({clothing: '', jewelry: ''});

  const run = (action: () => Promise<Result>, done: string) =>
    startTransition(async () => {
      setError(null);
      const r = await action();
      if (!r.ok) return setError(r.message ?? 'Something went wrong.');
      showToast({body: done, uniqueID: 'catalog'});
      router.refresh();
    });

  const count = (id: string) => products.filter((p) => p.categoryId === id).length;

  return (
    <VStack gap={6}>
      {error && <Banner status="error" title={error} collapsible={false} />}
      <Grid columns={{minWidth: 380, max: 2}} gap={6} align="start">
        {(['clothing', 'jewelry'] as const).map((department) => {
          const list = categories.filter((c) => c.department === department);
          return (
            <Card key={department} padding={6}>
              <VStack gap={4}>
                <Heading level={2}>{department === 'clothing' ? 'Clothing' : 'Jewelry'} categories</Heading>
                <Text color="secondary">The order here is the order in the menu and on the section page. Renaming changes the URL.</Text>
                {list.map((c, i) => (
                  <CategoryRow key={`${c.id}-${c.name}`} category={c} count={count(c.id)} isFirst={i === 0} isLast={i === list.length - 1} run={run} />
                ))}
                <HStack gap={2} align="end">
                  <StackItem size="fill">
                    <TextInput label="New category" placeholder="e.g. Knitwear" value={newName[department]} onChange={(v) => setNewName({...newName, [department]: v})} />
                  </StackItem>
                  <Button
                    label="Add"
                    isDisabled={newName[department].trim().length < 2}
                    onClick={() => {
                      const name = newName[department].trim();
                      run(() => saveCategory({department, name, slug: slugify(name)}), `${name} added`);
                      setNewName({...newName, [department]: ''});
                    }}
                  />
                </HStack>
              </VStack>
            </Card>
          );
        })}
      </Grid>

      <Card padding={6}>
        <VStack gap={4}>
          <HStack justify="between" align="center">
            <Heading level={2}>Collections</Heading>
            <Button label="New collection" variant="primary" size="sm" href="/admin/collections/new" />
          </HStack>
          <List hasDividers edge="flush">
            {collections.map((c) => (
              <ListItem
                key={c.id}
                href={`/admin/collections/${c.id}`}
                label={c.name}
                description={c.tag ? `Automatic: products tagged “${c.tag}”` : `Hand-picked: ${c.productIds?.length ?? 0} products`}
                endContent={<Text color="secondary">/collections/{c.slug}</Text>}
              />
            ))}
          </List>
        </VStack>
      </Card>
    </VStack>
  );
}
