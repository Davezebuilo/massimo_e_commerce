'use client';

import {useState, useTransition} from 'react';
import {VStack, HStack} from '@astryxdesign/core/Stack';
import {Table} from '@astryxdesign/core/Table';
import {Link} from '@astryxdesign/core/Link';
import {Text} from '@astryxdesign/core/Text';
import {TextInput} from '@astryxdesign/core/TextInput';
import {NumberInput} from '@astryxdesign/core/NumberInput';
import {SegmentedControl, SegmentedControlItem} from '@astryxdesign/core/SegmentedControl';
import {StatusDot} from '@astryxdesign/core/StatusDot';
import {EmptyState} from '@astryxdesign/core/EmptyState';
import {useToast} from '@astryxdesign/core/Toast';
import type {Product} from '@/lib/types';
import {setVariantStock} from '@/lib/api/adminProducts';

type Row = {id: string; productId: string; productName: string; productStatus: string; label: string; sku: string; stock: number; threshold: number};

const level = (r: Row) => (r.stock === 0 ? 'out' : r.stock <= r.threshold ? 'low' : 'ok');
const levelUi = {
  out: {dot: 'error', text: 'Sold out'},
  low: {dot: 'warning', text: 'Low'},
  ok: {dot: 'success', text: 'In stock'},
} as const;

export function InventoryTable({products}: {products: Product[]}) {
  const showToast = useToast();
  const [, startSaving] = useTransition();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  // Local copy so edits show at once; the server action persists them.
  const [stock, setStock] = useState<Record<string, number>>({});

  const rows: Row[] = products
    .filter((p) => p.status !== 'archived')
    .flatMap((p) =>
      p.variants.map((v) => ({
        id: v.id,
        productId: p.id,
        productName: p.name,
        productStatus: p.status,
        label: Object.values(v.optionValues).join(' · ') || 'Single version',
        sku: v.sku,
        stock: stock[v.id] ?? v.stock,
        threshold: v.lowStockThreshold,
      })),
    );
  const q = query.trim().toLowerCase();
  const shown = rows.filter(
    (r) =>
      (filter === 'all' || (filter === 'low' ? level(r) !== 'ok' : level(r) === 'out')) &&
      (!q || r.productName.toLowerCase().includes(q) || r.sku.toLowerCase().includes(q)),
  );

  const save = (row: Row, value: number) => {
    const previous = row.stock;
    setStock((s) => ({...s, [row.id]: value}));
    startSaving(async () => {
      const r = await setVariantStock({variantId: row.id, stock: value});
      if (!r.ok) {
        setStock((s) => ({...s, [row.id]: previous}));
        showToast({body: r.message, type: 'error', uniqueID: `stock-${row.id}`});
      } else showToast({body: `${row.productName} (${row.label}): ${value} in stock`, uniqueID: 'stock-saved'});
    });
  };

  const lowCount = rows.filter((r) => level(r) !== 'ok').length;

  return (
    <VStack gap={4}>
      <HStack gap={3} wrap="wrap" justify="between" align="center">
        <TextInput label="Search inventory" isLabelHidden type="search" startIcon="search" placeholder="Product or SKU" value={query} onChange={setQuery} width={320} hasClear />
        <SegmentedControl label="Show" value={filter} onChange={setFilter}>
          <SegmentedControlItem value="all" label="All" />
          <SegmentedControlItem value="low" label={`Low stock (${lowCount})`} />
          <SegmentedControlItem value="out" label="Sold out" />
        </SegmentedControl>
      </HStack>
      <Table
        data={shown}
        idKey="id"
        hasHover
        density="compact"
        emptyState={<EmptyState title="Nothing to show" description="No versions match this filter." isCompact />}
        columns={[
          {
            key: 'product',
            header: 'Product',
            renderCell: (r) => (
              <VStack gap={0.5}>
                <Link href={`/admin/products/${r.productId}`} color="primary">{r.productName}</Link>
                <Text type="supporting" color="secondary">{r.label}{r.productStatus === 'draft' ? ' · Draft' : ''}</Text>
              </VStack>
            ),
          },
          {key: 'sku', header: 'SKU'},
          {
            key: 'level',
            header: 'Status',
            renderCell: (r) => (
              <HStack gap={2} align="center">
                <StatusDot variant={levelUi[level(r)].dot} label={levelUi[level(r)].text} />
                <Text>{levelUi[level(r)].text}</Text>
              </HStack>
            ),
          },
          {
            key: 'stock',
            header: 'In stock',
            align: 'end',
            renderCell: (r) => (
              <NumberInput
                label={`Stock for ${r.productName}, ${r.label}`}
                isLabelHidden
                size="sm"
                min={0}
                isIntegerOnly
                hasNumberSteppers
                width={110}
                value={r.stock}
                onChange={(v) => v !== r.stock && save(r, v)}
              />
            ),
          },
        ]}
      />
      <Text type="supporting" color="secondary">Changes save as you edit. Archived products are hidden.</Text>
    </VStack>
  );
}
