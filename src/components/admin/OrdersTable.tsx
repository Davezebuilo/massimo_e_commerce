'use client';

import {Table} from '@astryxdesign/core/Table';
import {HStack} from '@astryxdesign/core/Stack';
import {Link} from '@astryxdesign/core/Link';
import {Text} from '@astryxdesign/core/Text';
import {StatusDot} from '@astryxdesign/core/StatusDot';
import type {Order} from '@/lib/types';
import {formatMoney} from '@/lib/money';
import {formatDate, statusLabels} from '@/lib/account';

const dot: Record<string, 'success' | 'warning' | 'error' | 'accent' | 'neutral'> = {
  pending_payment: 'warning',
  paid: 'accent',
  processing: 'accent',
  shipped: 'success',
  delivered: 'neutral',
  cancelled: 'error',
  refunded: 'neutral',
};

export function OrderStatus({status}: {status: string}) {
  const label = statusLabels[status] ?? status;
  return (
    <HStack gap={2} align="center">
      <StatusDot variant={dot[status] ?? 'neutral'} label={label} />
      <Text>{label}</Text>
    </HStack>
  );
}

export function OrdersTable({orders, isCompact}: {orders: Order[]; isCompact?: boolean}) {
  return (
    <Table
      data={orders}
      idKey="id"
      density={isCompact ? 'compact' : 'balanced'}
      hasHover
      columns={[
        {key: 'number', header: 'Order', renderCell: (o) => <Link href={`/admin/orders/${o.id}`}>{o.number}</Link>},
        {key: 'createdAt', header: 'Date', renderCell: (o) => formatDate(o.createdAt)},
        ...(isCompact ? [] : [{key: 'email', header: 'Customer', renderCell: (o: Order) => o.address.fullName + ' · ' + o.email}]),
        {key: 'status', header: 'Status', renderCell: (o) => <OrderStatus status={o.status} />},
        ...(isCompact ? [] : [{key: 'items', header: 'Items', align: 'end' as const, renderCell: (o: Order) => String(o.items.reduce((n, i) => n + i.quantity, 0))}]),
        {key: 'total', header: 'Total', align: 'end', renderCell: (o) => formatMoney(o.total, o.currency)},
      ]}
    />
  );
}
