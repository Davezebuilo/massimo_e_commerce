import {Suspense} from 'react';
import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {VStack} from '@astryxdesign/core/Stack';
import {Grid} from '@astryxdesign/core/Grid';
import {Heading} from '@astryxdesign/core/Heading';
import {Text} from '@astryxdesign/core/Text';
import {Link} from '@astryxdesign/core/Link';
import {List, ListItem} from '@astryxdesign/core/List';
import {Skeleton} from '@astryxdesign/core/Skeleton';
import {requireStaff} from '@/lib/session';
import {adminGetOrder} from '@/lib/api/admin';
import {formatDate, statusLabels} from '@/lib/account';
import {AdminPage} from '@/components/admin/AdminPage';
import {OrderDetail} from '@/components/account/OrderDetail';
import {OrderActions} from '@/components/admin/OrderActions';

export const metadata: Metadata = {title: 'Order'};

type Props = PageProps<'/admin/orders/[id]'>;

async function AdminOrder({params}: Pick<Props, 'params'>) {
  const {id} = await params;
  const staff = await requireStaff(`/admin/orders/${id}`);
  const order = await adminGetOrder(id);
  if (!order) notFound();
  return (
    <VStack gap={8}>
      <Grid columns={{minWidth: 320, max: 2}} gap={6} align="start">
        <VStack gap={3}>
          <Heading level={2}>Customer</Heading>
          <Text>{order.address.fullName}</Text>
          <Link href={`mailto:${order.email}`}>{order.email}</Link>
          <Link href={`tel:${order.phone.replace(/\s/g, '')}`}>{order.phone}</Link>
          <Text color="secondary">{order.customerId ? 'Has an account' : 'Guest checkout'}</Text>
          {order.gift.message && (
            <VStack gap={1}>
              <Text weight="medium">Gift note to print</Text>
              <Text color="secondary">“{order.gift.message}”</Text>
            </VStack>
          )}
          <Heading level={2}>History</Heading>
          <List hasDividers edge="flush" density="compact">
            {[...order.events].reverse().map((e, i) => (
              <ListItem key={i} label={statusLabels[e.status] ?? e.status} description={[formatDate(e.at), e.note].filter(Boolean).join(' · ')} />
            ))}
          </List>
        </VStack>
        <OrderActions order={order} role={staff.role} />
      </Grid>
      <OrderDetail order={order} />
    </VStack>
  );
}

export default function AdminOrderPage({params}: Props) {
  return (
    <AdminPage title="Order">
      <Suspense fallback={<Skeleton height={500} />}>
        <AdminOrder params={params} />
      </Suspense>
    </AdminPage>
  );
}
