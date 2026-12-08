import {Suspense} from 'react';
import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {VStack} from '@astryxdesign/core/Stack';
import {Grid} from '@astryxdesign/core/Grid';
import {Card} from '@astryxdesign/core/Card';
import {Heading} from '@astryxdesign/core/Heading';
import {Text} from '@astryxdesign/core/Text';
import {Link} from '@astryxdesign/core/Link';
import {List, ListItem} from '@astryxdesign/core/List';
import {EmptyState} from '@astryxdesign/core/EmptyState';
import {Skeleton} from '@astryxdesign/core/Skeleton';
import {requireStaff} from '@/lib/session';
import {adminGetCustomer} from '@/lib/api/admin';
import {countries} from '@/config/regions';
import {formatDate} from '@/lib/account';
import {AdminPage} from '@/components/admin/AdminPage';
import {OrdersTable} from '@/components/admin/OrdersTable';
import {moneyList} from '@/lib/money';

export const metadata: Metadata = {title: 'Customer'};

type Props = PageProps<'/admin/customers/[id]'>;

async function CustomerDetail({params}: Pick<Props, 'params'>) {
  const {id} = await params;
  await requireStaff(`/admin/customers/${id}`);
  const data = await adminGetCustomer(id);
  if (!data) notFound();
  const {customer: c, addresses, orders} = data;
  return (
    <VStack gap={6}>
      <Grid columns={{minWidth: 300, max: 2}} gap={6} align="start">
        <Card padding={5}>
          <VStack gap={2}>
            <Heading level={2}>{c.name}</Heading>
            <Link href={`mailto:${c.email}`}>{c.email}</Link>
            {c.phone && <Text color="secondary">{c.phone}</Text>}
            <Text color="secondary">Joined {formatDate(c.createdAt)}</Text>
            <Text color="secondary">{c.orderCount} {c.orderCount === 1 ? 'order' : 'orders'} · {moneyList(c.spent)}</Text>
          </VStack>
        </Card>
        <Card padding={5}>
          <VStack gap={2}>
            <Heading level={2}>Saved addresses</Heading>
            {addresses.length ? (
              <List hasDividers edge="flush" density="compact">
                {addresses.map((a) => (
                  <ListItem
                    key={a.id}
                    label={a.isDefault ? `${a.fullName} · Default` : a.fullName}
                    description={[a.line1, a.line2, [a.city, a.state, a.postcode].filter(Boolean).join(', '), countries.find((x) => x.code === a.country)?.name].filter(Boolean).join(' · ')}
                  />
                ))}
              </List>
            ) : (
              <Text color="secondary">None saved.</Text>
            )}
          </VStack>
        </Card>
      </Grid>
      <VStack gap={3}>
        <Heading level={2}>Orders</Heading>
        {orders.length ? <OrdersTable orders={orders} /> : <EmptyState title="No orders yet" isCompact />}
      </VStack>
    </VStack>
  );
}

export default function CustomerPage({params}: Props) {
  return (
    <AdminPage title="Customer">
      <Suspense fallback={<Skeleton height={400} />}>
        <CustomerDetail params={params} />
      </Suspense>
    </AdminPage>
  );
}
