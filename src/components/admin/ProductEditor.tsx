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
import {Divider} from '@astryxdesign/core/Divider';
import {FormLayout} from '@astryxdesign/core/FormLayout';
import {TextInput} from '@astryxdesign/core/TextInput';
import {TextArea} from '@astryxdesign/core/TextArea';
import {NumberInput} from '@astryxdesign/core/NumberInput';
import {Selector} from '@astryxdesign/core/Selector';
import {CheckboxInput} from '@astryxdesign/core/CheckboxInput';
import {SegmentedControl, SegmentedControlItem} from '@astryxdesign/core/SegmentedControl';
import {Table} from '@astryxdesign/core/Table';
import {useToast} from '@astryxdesign/core/Toast';
import {site, type Currency} from '@/config/site';
import type {Category, Department, Product} from '@/lib/types';
import {combinations, comboKey, slugify, toMajor, toMinor} from '@/lib/productAdmin';
import {saveProduct} from '@/lib/api/adminProducts';
import {ProductImage} from '@/components/product/ProductImage';

type Prices = Record<Currency, number>; // major units while editing
type VariantDraft = {offered: boolean; sku: string; stock: number; prices: Prices};
type ImageDraft = {url: string; alt: string; optionValue: string};
type OptionDraft = {name: string; valuesText: string};

const zeroPrices = (): Prices => Object.fromEntries(site.currencies.map((c) => [c, 0])) as Prices;
const parseValues = (text: string) => [...new Set(text.split(',').map((v) => v.trim()).filter(Boolean))];

type Props = {product?: Product; categories: Category[]; projectImages: string[]};

export function ProductEditor({product, categories, projectImages}: Props) {
  const router = useRouter();
  const showToast = useToast();
  const [isSaving, startSaving] = useTransition();
  const [error, setError] = useState<{message: string; fields?: Record<string, string>} | null>(null);

  const [basics, setBasics] = useState({
    name: product?.name ?? '',
    slug: product?.slug ?? '',
    department: (product?.department ?? 'jewelry') as Department,
    categoryId: product?.categoryId ?? '',
    description: product?.description ?? '',
    details: product?.details ?? '',
    care: product?.care ?? '',
    tags: product?.tags.join(', ') ?? '',
    status: product?.status ?? 'draft',
    lowStockThreshold: product?.variants[0]?.lowStockThreshold ?? 3,
  });
  const [slugTouched, setSlugTouched] = useState(!!product);
  const [images, setImages] = useState<ImageDraft[]>(product?.images.map((i) => ({url: i.url, alt: i.alt, optionValue: i.optionValue ?? ''})) ?? []);
  const [newImageUrl, setNewImageUrl] = useState('');
  const [options, setOptions] = useState<OptionDraft[]>(product?.options.map((o) => ({name: o.name, valuesText: o.values.join(', ')})) ?? []);
  const [drafts, setDrafts] = useState<Record<string, VariantDraft>>(() =>
    Object.fromEntries(
      (product?.variants ?? []).map((v) => [
        comboKey(v.optionValues),
        {offered: true, sku: v.sku, stock: v.stock, prices: Object.fromEntries(site.currencies.map((c) => [c, toMajor(v.prices[c]?.amount ?? 0)])) as Prices},
      ]),
    ),
  );
  const [bulk, setBulk] = useState<Prices & {stock: number}>({...zeroPrices(), stock: 0});

  // Derived every render: the version rows always match the options above them.
  const parsedOptions = options.map((o) => ({name: o.name.trim(), values: parseValues(o.valuesText)})).filter((o) => o.name && o.values.length);
  const combos = combinations(parsedOptions);
  const skuBase = (basics.slug || slugify(basics.name) || 'item').toUpperCase().slice(0, 12);
  const draftFor = (combo: Record<string, string>): VariantDraft =>
    drafts[comboKey(combo)] ?? {
      offered: !product, // new products offer every combination; on edits, new combinations start off
      sku: [skuBase, ...Object.values(combo).map((v) => slugify(v).toUpperCase())].join('-').slice(0, 60),
      stock: 0,
      prices: zeroPrices(),
    };
  const updateDraft = (combo: Record<string, string>, patch: Partial<VariantDraft>) =>
    setDrafts((d) => ({...d, [comboKey(combo)]: {...draftFor(combo), ...patch}}));

  const set = (patch: Partial<typeof basics>) => {
    setError(null);
    setBasics((b) => {
      const next = {...b, ...patch};
      if (patch.name !== undefined && !slugTouched) next.slug = slugify(patch.name);
      if (patch.department && patch.department !== b.department) next.categoryId = '';
      return next;
    });
  };
  const fieldStatus = (key: string) => (error?.fields?.[key] ? {type: 'error' as const, message: error.fields[key]} : undefined);
  const optionValues = parsedOptions.flatMap((o) => o.values);

  const save = () =>
    startSaving(async () => {
      const result = await saveProduct({
        id: product?.id,
        name: basics.name,
        slug: basics.slug,
        department: basics.department,
        categoryId: basics.categoryId,
        description: basics.description,
        details: basics.details || undefined,
        care: basics.care || undefined,
        status: basics.status,
        tags: parseValues(basics.tags),
        images: images.map((i) => ({url: i.url, alt: i.alt, optionValue: i.optionValue || undefined})),
        options: parsedOptions,
        variants: combos
          .filter((c) => draftFor(c).offered)
          .map((c) => {
            const d = draftFor(c);
            return {
              optionValues: c,
              sku: d.sku,
              stock: d.stock,
              lowStockThreshold: basics.lowStockThreshold,
              prices: Object.fromEntries(site.currencies.map((cur) => [cur, toMinor(d.prices[cur])])),
            };
          }),
      });
      if (!result.ok) {
        setError(result);
        window.scrollTo({top: 0, behavior: 'smooth'});
        return;
      }
      showToast({body: `${basics.name} saved`, uniqueID: 'product-saved'});
      if (!product) router.replace(`/admin/products/${result.id}`);
      else router.refresh();
    });

  return (
    <VStack gap={6}>
      {error && <Banner status="error" title="Couldn’t save" description={error.message} collapsible={false} />}

      <Card padding={6}>
        <VStack gap={5}>
          <Heading level={2}>Basics</Heading>
          <FormLayout defaultOptionality="required">
            <TextInput label="Name" value={basics.name} onChange={(name) => set({name})} status={fieldStatus('name')} />
            <TextInput
              label="URL"
              description={`massimo.example/products/${basics.slug || '…'}`}
              value={basics.slug}
              onChange={(slug) => {
                setSlugTouched(true);
                set({slug: slugify(slug)});
              }}
              status={fieldStatus('slug')}
            />
            <Grid columns={{minWidth: 220, max: 2}} gap={4}>
              <Selector
                label="Section"
                options={[{value: 'clothing', label: 'Clothing'}, {value: 'jewelry', label: 'Jewelry'}]}
                value={basics.department}
                onChange={(d) => set({department: (d ?? 'jewelry') as Department})}
              />
              <Selector
                label="Category"
                placeholder="Choose a category"
                options={categories.filter((c) => c.department === basics.department).map((c) => ({value: c.id, label: c.name}))}
                value={basics.categoryId || undefined}
                onChange={(categoryId) => set({categoryId: categoryId ?? ''})}
                status={fieldStatus('categoryId')}
              />
            </Grid>
            <TextArea label="Short description" description="Shown under the name and in search." rows={2} maxLength={600} value={basics.description} onChange={(description) => set({description})} status={fieldStatus('description')} />
            <TextArea label="Details" isOptional rows={4} value={basics.details} onChange={(details) => set({details})} />
            <TextArea label="Care" isOptional rows={2} value={basics.care} onChange={(care) => set({care})} />
            <TextInput label="Tags" isOptional description="Comma separated. “new” and “bestseller” feed those collections." value={basics.tags} onChange={(tags) => set({tags})} />
          </FormLayout>
        </VStack>
      </Card>

      <Card padding={6}>
        <VStack gap={5}>
          <VStack gap={1}>
            <Heading level={2}>Images</Heading>
            {/* shortcut: pick project images or paste a link; uploads to R2 arrive with the backend. */}
            <Text color="secondary">The first image is the main one. Uploads arrive with the backend; for now pick a project image or paste a link.</Text>
          </VStack>
          {error?.fields?.images && <Text color="secondary">{error.fields.images}</Text>}
          {images.map((img, i) => (
            <HStack key={`${img.url}-${i}`} gap={3} align="start" wrap="wrap">
              <VStack width={72}>
                <ProductImage src={img.url} alt="" sizes="72px" />
              </VStack>
              <StackItem size="fill">
                <VStack gap={2}>
                  <Text type="supporting" color="secondary">{img.url}</Text>
                  <TextInput label="Alt text" description="Describe the photo for screen readers." value={img.alt} onChange={(alt) => setImages((list) => list.map((x, j) => (j === i ? {...x, alt} : x)))} status={fieldStatus(`images.${i}.alt`)} />
                  {optionValues.length > 0 && (
                    <Selector
                      label="Shows option"
                      isOptional
                      placeholder="Any"
                      hasClear
                      options={optionValues}
                      value={img.optionValue || null}
                      onChange={(v) => setImages((list) => list.map((x, j) => (j === i ? {...x, optionValue: v ?? ''} : x)))}
                    />
                  )}
                </VStack>
              </StackItem>
              <VStack gap={1}>
                <Button label="Move up" size="sm" variant="ghost" isDisabled={i === 0} onClick={() => setImages((list) => list.map((x, j, a) => (j === i - 1 ? a[i] : j === i ? a[i - 1] : x)))} />
                <Button label="Remove" size="sm" variant="ghost" onClick={() => setImages((list) => list.filter((_, j) => j !== i))} />
              </VStack>
            </HStack>
          ))}
          <Divider />
          <Grid columns={{minWidth: 240, max: 2}} gap={4}>
            <Selector
              label="Add a project image"
              placeholder="Choose an image"
              hasSearch
              options={projectImages}
              value={undefined}
              onChange={(url) => url && setImages((list) => [...list, {url, alt: basics.name, optionValue: ''}])}
            />
            <HStack gap={2} align="end">
              <StackItem size="fill">
                <TextInput label="Or paste an image link" placeholder="https://…" value={newImageUrl} onChange={setNewImageUrl} />
              </StackItem>
              <Button
                label="Add"
                isDisabled={!newImageUrl.trim()}
                onClick={() => {
                  setImages((list) => [...list, {url: newImageUrl.trim(), alt: basics.name, optionValue: ''}]);
                  setNewImageUrl('');
                }}
              />
            </HStack>
          </Grid>
        </VStack>
      </Card>

      <Card padding={6}>
        <VStack gap={5}>
          <VStack gap={1}>
            <Heading level={2}>Options</Heading>
            <Text color="secondary">For example Size (S, M, L) or Finish (18k Gold, Sterling Silver). Leave empty for a single version.</Text>
          </VStack>
          {options.map((o, i) => (
            <HStack key={i} gap={3} align="end" wrap="wrap">
              <TextInput label="Option" placeholder="Size" value={o.name} onChange={(name) => setOptions((list) => list.map((x, j) => (j === i ? {...x, name} : x)))} width={180} />
              <StackItem size="fill">
                <TextInput label="Values" placeholder="S, M, L" description="Comma separated" value={o.valuesText} onChange={(valuesText) => setOptions((list) => list.map((x, j) => (j === i ? {...x, valuesText} : x)))} />
              </StackItem>
              <Button label="Remove" variant="ghost" onClick={() => setOptions((list) => list.filter((_, j) => j !== i))} />
            </HStack>
          ))}
          <HStack>
            <Button label="Add an option" isDisabled={options.length >= 3} onClick={() => setOptions((list) => [...list, {name: '', valuesText: ''}])} />
          </HStack>
        </VStack>
      </Card>

      <Card padding={6}>
        <VStack gap={5}>
          <VStack gap={1}>
            <Heading level={2}>Versions, stock and prices</Heading>
            <Text color="secondary">{combos.length} {combos.length === 1 ? 'combination' : 'combinations'}. Untick the ones you don’t make. Prices are in each currency’s main unit.</Text>
          </VStack>
          {error?.fields?.variants && <Banner status="error" title={error.fields.variants} collapsible={false} />}
          <HStack gap={3} align="end" wrap="wrap">
            <Text weight="medium">Set every version:</Text>
            {site.currencies.map((c) => (
              <NumberInput key={c} label={c} size="sm" min={0} value={bulk[c]} onChange={(v) => setBulk((b) => ({...b, [c]: v}))} width={120} />
            ))}
            <NumberInput label="Stock" size="sm" min={0} isIntegerOnly value={bulk.stock} onChange={(v) => setBulk((b) => ({...b, stock: v}))} width={100} />
            <Button
              label="Apply"
              size="sm"
              onClick={() => combos.forEach((c) => updateDraft(c, {stock: bulk.stock, prices: Object.fromEntries(site.currencies.map((cur) => [cur, bulk[cur]])) as Prices}))}
            />
          </HStack>
          <Table
            data={combos.map((c) => ({id: comboKey(c) || 'single', combo: c}))}
            idKey="id"
            density="compact"
            columns={[
              {
                key: 'offered',
                header: 'Offer',
                renderCell: (r) => (
                  <CheckboxInput label={`Offer ${Object.values(r.combo).join(' · ') || 'this product'}`} isLabelHidden value={draftFor(r.combo).offered} onChange={(offered) => updateDraft(r.combo, {offered})} />
                ),
              },
              {key: 'version', header: 'Version', renderCell: (r) => Object.values(r.combo).join(' · ') || 'Single version'},
              {
                key: 'sku',
                header: 'SKU',
                renderCell: (r) => <TextInput label="SKU" isLabelHidden size="sm" value={draftFor(r.combo).sku} onChange={(sku) => updateDraft(r.combo, {sku})} isDisabled={!draftFor(r.combo).offered} />,
              },
              {
                key: 'stock',
                header: 'Stock',
                renderCell: (r) => (
                  <NumberInput label="Stock" isLabelHidden size="sm" min={0} isIntegerOnly value={draftFor(r.combo).stock} onChange={(stock) => updateDraft(r.combo, {stock})} isDisabled={!draftFor(r.combo).offered} width={90} />
                ),
              },
              ...site.currencies.map((c) => ({
                key: c,
                header: c,
                renderCell: (r: {combo: Record<string, string>}) => (
                  <NumberInput
                    label={`${c} price`}
                    isLabelHidden
                    size="sm"
                    min={0}
                    value={draftFor(r.combo).prices[c]}
                    onChange={(v: number) => updateDraft(r.combo, {prices: {...draftFor(r.combo).prices, [c]: v}})}
                    isDisabled={!draftFor(r.combo).offered}
                    width={120}
                  />
                ),
              })),
            ]}
          />
          <NumberInput
            label="Low stock alert at"
            description="Versions at or below this show “Only a few left” and appear on the overview."
            min={0}
            isIntegerOnly
            value={basics.lowStockThreshold}
            onChange={(lowStockThreshold) => set({lowStockThreshold})}
            width={200}
          />
        </VStack>
      </Card>

      <Card padding={6}>
        <HStack justify="between" align="center" wrap="wrap" gap={4}>
          <VStack gap={2}>
            <Text weight="medium">Status</Text>
            <SegmentedControl label="Status" value={basics.status} onChange={(status) => set({status: status as typeof basics.status})}>
              <SegmentedControlItem value="draft" label="Draft" />
              <SegmentedControlItem value="active" label="Active" />
              <SegmentedControlItem value="archived" label="Archived" />
            </SegmentedControl>
            <Text type="supporting" color="secondary">Only active products appear on the store.</Text>
          </VStack>
          <HStack gap={2}>
            {product?.status === 'active' && <Button label="View on store" href={`/products/${product.slug}`} />}
            <Button label={product ? 'Save changes' : 'Create product'} variant="primary" isLoading={isSaving} onClick={save} />
          </HStack>
        </HStack>
      </Card>
    </VStack>
  );
}
