'use client';

import {useState, useTransition} from 'react';
import {useRouter} from 'next/navigation';
import {VStack, HStack} from '@astryxdesign/core/Stack';
import {Card} from '@astryxdesign/core/Card';
import {Heading} from '@astryxdesign/core/Heading';
import {Text} from '@astryxdesign/core/Text';
import {Button} from '@astryxdesign/core/Button';
import {Banner} from '@astryxdesign/core/Banner';
import {FormLayout} from '@astryxdesign/core/FormLayout';
import {TextInput} from '@astryxdesign/core/TextInput';
import {TextArea} from '@astryxdesign/core/TextArea';
import {Selector} from '@astryxdesign/core/Selector';
import {SegmentedControl, SegmentedControlItem} from '@astryxdesign/core/SegmentedControl';
import {CheckboxList, CheckboxListItem} from '@astryxdesign/core/CheckboxList';
import {useToast} from '@astryxdesign/core/Toast';
import type {Collection, Product} from '@/lib/types';
import {slugify} from '@/lib/productAdmin';
import {deleteCollection, saveCollection} from '@/lib/api/adminCatalog';

type Props = {collection?: Collection; products: Product[]; projectImages: string[]};

export function CollectionEditor({collection, products, projectImages}: Props) {
  const router = useRouter();
  const showToast = useToast();
  const [isSaving, startSaving] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: collection?.name ?? '',
    slug: collection?.slug ?? '',
    description: collection?.description ?? '',
    image: collection?.image ?? projectImages[0] ?? '',
    mode: collection?.productIds ? 'manual' : 'tag',
    tag: collection?.tag ?? '',
    productIds: collection?.productIds ?? [],
  });
  const [slugTouched, setSlugTouched] = useState(!!collection);
  const set = (patch: Partial<typeof form>) => {
    setError(null);
    setForm((f) => ({...f, ...patch, ...(patch.name !== undefined && !slugTouched ? {slug: slugify(patch.name)} : {})}));
  };
  const tagged = form.tag ? products.filter((p) => p.status === 'active' && p.tags.includes(form.tag.trim())).length : 0;

  const run = (action: () => Promise<{ok: boolean; id?: string; message?: string}>, onOk: (id?: string) => void) =>
    startSaving(async () => {
      const r = await action();
      if (!r.ok) return setError(r.message ?? 'Something went wrong.');
      onOk(r.id);
    });

  return (
    <VStack gap={6}>
      {error && <Banner status="error" title="Couldn’t save" description={error} collapsible={false} />}
      <Card padding={6}>
        <FormLayout defaultOptionality="required">
          <TextInput label="Name" value={form.name} onChange={(name) => set({name})} />
          <TextInput label="URL" description={`/collections/${form.slug || '…'}`} value={form.slug} onChange={(v) => (setSlugTouched(true), set({slug: slugify(v)}))} />
          <TextArea label="Description" rows={2} value={form.description} onChange={(description) => set({description})} />
          <Selector label="Image" hasSearch options={projectImages} value={form.image || undefined} onChange={(image) => set({image: image ?? ''})} />
        </FormLayout>
      </Card>
      <Card padding={6}>
        <VStack gap={4}>
          <Heading level={2}>Products</Heading>
          <SegmentedControl label="How products are added" value={form.mode} onChange={(mode) => set({mode})}>
            <SegmentedControlItem value="tag" label="Automatic, by tag" />
            <SegmentedControlItem value="manual" label="Hand-picked" />
          </SegmentedControl>
          {form.mode === 'tag' ? (
            <TextInput label="Tag" description={`Active products with this tag join automatically. Currently ${tagged}.`} value={form.tag} onChange={(tag) => set({tag})} />
          ) : (
            <CheckboxList label="Products in this collection" description="Shown in the order you tick them." value={form.productIds} onChange={(productIds) => set({productIds})}>
              {products
                .filter((p) => p.status !== 'archived')
                .map((p) => (
                  <CheckboxListItem key={p.id} value={p.id} label={p.name} description={p.status === 'draft' ? 'Draft: hidden until published' : undefined} />
                ))}
            </CheckboxList>
          )}
          <Text type="supporting" color="secondary">Only active products appear on the store.</Text>
        </VStack>
      </Card>
      <HStack justify="between">
        {collection ? (
          <Button
            label="Delete collection"
            variant="destructive"
            isDisabled={isSaving}
            onClick={() => run(() => deleteCollection(collection.id), () => router.replace('/admin/categories'))}
          />
        ) : (
          <Text color="secondary">New collections are live as soon as they’re created.</Text>
        )}
        <HStack gap={2}>
          {collection && <Button label="View on store" href={`/collections/${collection.slug}`} />}
          <Button
            label={collection ? 'Save changes' : 'Create collection'}
            variant="primary"
            isLoading={isSaving}
            onClick={() =>
              run(
                () => saveCollection({...form, id: collection?.id, tag: form.mode === 'tag' ? form.tag : undefined, productIds: form.mode === 'manual' ? form.productIds : undefined}),
                (id) => {
                  showToast({body: `${form.name} saved`, uniqueID: 'collection'});
                  if (!collection) router.replace(`/admin/collections/${id}`);
                  else router.refresh();
                },
              )
            }
          />
        </HStack>
      </HStack>
    </VStack>
  );
}
