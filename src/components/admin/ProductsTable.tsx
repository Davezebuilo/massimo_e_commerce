'use client';

import {useState} from 'react';
import {VStack, HStack} from '@astryxdesign/core/Stack';
import {Table} from '@astryxdesign/core/Table';
import {Link} from '@astryxdesign/core/Link';
import {Text} from '@astryxdesign/core/Text';
import {TextInput} from '@astryxdesign/core/TextInput';
import {SegmentedControl, SegmentedControlItem} from '@astryxdesign/core/SegmentedControl';
import {StatusDot} from '@astryxdesign/core/StatusDot';
import {EmptyState} from '@astryxdesign/core/EmptyState';
import type {Category, Product} from '@/lib/types';
import {formatMoney} from '@/lib/money';
import {priceRange} from '@/lib/product';
import {ProductImage} from '@/components/product/ProductImage';

const statusDot = {active: 'success', draft: 'neutral', archived: 'warning'} as const;
const statusLabel = {active: 'Active', draft: 'Draft', archived: 'Archived'};

export function ProductsTable({products, categories}: {products: Product[]; categories: Category[]}) {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  const q = query.trim().toLowerCase();
  const rows = products.filter(
    (p) =>
      (status === 'all' || p.status === status) &&
      (!q || p.name.toLowerCase().includes(q) || p.variants.some((v) => v.sku.toLowerCase().includes(q))),
  );
  const categoryName = (id: string) => categories.find((c) => c.id === id)?.name ?? '—';

  return (
    <VStack gap={4}>
      <HStack gap={3} wrap="wrap" justify="between" align="center">
        <TextInput label="Search products" isLabelHidden type="search" startIcon="search" placeholder="Search by name or SKU" value={query} onChange={setQuery} width={320} hasClear />
        <SegmentedControl label="Status" value={status} onChange={setStatus}>
          <SegmentedControlItem value="all" label="All" />
          <SegmentedControlItem value="active" label="Active" />
          <SegmentedControlItem value="draft" label="Draft" />
          <SegmentedControlItem value="archived" label="Archived" />
        </SegmentedControl>
      </HStack>
      <Table
        data={rows}
        idKey="id"
        hasHover
        emptyState={<EmptyState title="No products match" description="Try another search or status." isCompact />}
        columns={[
          {
            key: 'name',
            header: 'Product',
            renderCell: (p) => (
              <HStack gap={3} align="center">
                <VStack width={40}>{p.images[0] && <ProductImage src={p.images[0].url} alt="" ratio={1} sizes="40px" />}</VStack>
                <VStack gap={0.5}>
                  <Link href={`/admin/products/${p.id}`} color="primary">{p.name}</Link>
                  <Text type="supporting" color="secondary">{p.department === 'clothing' ? 'Clothing' : 'Jewelry'} · {categoryName(p.categoryId)}</Text>
                </VStack>
              </HStack>
            ),
          },
          {
            key: 'status',
            header: 'Status',
            renderCell: (p) => (
              <HStack gap={2} align="center">
                <StatusDot variant={statusDot[p.status]} label={statusLabel[p.status]} />
                <Text>{statusLabel[p.status]}</Text>
              </HStack>
            ),
          },
          {key: 'variants', header: 'Versions', align: 'end', renderCell: (p) => String(p.variants.length)},
          {
            key: 'stock',
            header: 'Stock',
            align: 'end',
            renderCell: (p) => {
              const total = p.variants.reduce((n, v) => n + v.stock, 0);
              return total === 0 ? 'Sold out' : String(total);
            },
          },
          {
            key: 'price',
            header: 'Price',
            align: 'end',
            renderCell: (p) => {
              const r = priceRange(p, 'NGN');
              return r ? `${r.hasRange ? 'From ' : ''}${formatMoney(r.amount, 'NGN')}` : '—';
            },
          },
        ]}
      />
    </VStack>
  );
}
