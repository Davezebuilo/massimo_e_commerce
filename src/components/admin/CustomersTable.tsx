'use client';

import {useState} from 'react';
import {VStack} from '@astryxdesign/core/Stack';
import {Table} from '@astryxdesign/core/Table';
import {Link} from '@astryxdesign/core/Link';
import {Text} from '@astryxdesign/core/Text';
import {TextInput} from '@astryxdesign/core/TextInput';
import {EmptyState} from '@astryxdesign/core/EmptyState';
import type {CustomerSummary} from '@/lib/api/admin';
import {moneyList} from '@/lib/money';
import {formatDate} from '@/lib/account';


export function CustomersTable({customers}: {customers: CustomerSummary[]}) {
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  const rows = customers.filter((c) => !q || c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q));
  return (
    <VStack gap={4}>
      <TextInput label="Search customers" isLabelHidden type="search" startIcon="search" placeholder="Name or email" value={query} onChange={setQuery} width={320} hasClear />
      <Table
        data={rows}
        idKey="id"
        hasHover
        emptyState={<EmptyState title="No customers yet" description="People who create an account appear here." isCompact />}
        columns={[
          {
            key: 'name',
            header: 'Customer',
            renderCell: (c) => (
              <VStack gap={0.5}>
                <Link href={`/admin/customers/${c.id}`} color="primary">{c.name}</Link>
                <Text type="supporting" color="secondary">{c.email}</Text>
              </VStack>
            ),
          },
          {key: 'orders', header: 'Orders', align: 'end', renderCell: (c) => String(c.orderCount)},
          {key: 'spent', header: 'Spent', align: 'end', renderCell: (c) => moneyList(c.spent)},
          {key: 'last', header: 'Last order', renderCell: (c) => (c.lastOrderAt ? formatDate(c.lastOrderAt) : '—')},
          {key: 'joined', header: 'Joined', renderCell: (c) => formatDate(c.createdAt)},
        ]}
      />
    </VStack>
  );
}
