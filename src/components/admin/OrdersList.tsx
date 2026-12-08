'use client';

import {useState} from 'react';
import {VStack, HStack} from '@astryxdesign/core/Stack';
import {TextInput} from '@astryxdesign/core/TextInput';
import {SegmentedControl, SegmentedControlItem} from '@astryxdesign/core/SegmentedControl';
import {EmptyState} from '@astryxdesign/core/EmptyState';
import type {Order} from '@/lib/types';
import {OrdersTable} from './OrdersTable';

const groups: Record<string, (o: Order) => boolean> = {
  all: () => true,
  open: (o) => ['pending_payment', 'paid', 'processing'].includes(o.status),
  shipped: (o) => o.status === 'shipped',
  done: (o) => ['delivered', 'cancelled', 'refunded'].includes(o.status),
};

export function OrdersList({orders}: {orders: Order[]}) {
  const [group, setGroup] = useState('open');
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  const rows = orders.filter(
    (o) => groups[group](o) && (!q || o.number.toLowerCase().includes(q) || o.email.toLowerCase().includes(q) || o.address.fullName.toLowerCase().includes(q)),
  );
  return (
    <VStack gap={4}>
      <HStack gap={3} wrap="wrap" justify="between" align="center">
        <TextInput label="Search orders" isLabelHidden type="search" startIcon="search" placeholder="Order number, name or email" value={query} onChange={setQuery} width={320} hasClear />
        <SegmentedControl label="Show" value={group} onChange={setGroup}>
          <SegmentedControlItem value="open" label="To do" />
          <SegmentedControlItem value="shipped" label="Shipped" />
          <SegmentedControlItem value="done" label="Closed" />
          <SegmentedControlItem value="all" label="All" />
        </SegmentedControl>
      </HStack>
      {rows.length ? <OrdersTable orders={rows} /> : <EmptyState title="No orders here" description="Orders placed on the storefront appear in this list." isCompact />}
    </VStack>
  );
}
