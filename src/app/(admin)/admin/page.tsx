import {Suspense} from 'react';
import {VStack, HStack} from '@astryxdesign/core/Stack';
import {Grid} from '@astryxdesign/core/Grid';
import {Card} from '@astryxdesign/core/Card';
import {Heading} from '@astryxdesign/core/Heading';
import {Text} from '@astryxdesign/core/Text';
import {Button} from '@astryxdesign/core/Button';
import {List, ListItem} from '@astryxdesign/core/List';
import {EmptyState} from '@astryxdesign/core/EmptyState';
import {Skeleton} from '@astryxdesign/core/Skeleton';
import {requireStaff} from '@/lib/session';
import {adminDashboard} from '@/lib/api/admin';
import {formatMoney} from '@/lib/money';
import {site} from '@/config/site';
import {AdminPage} from '@/components/admin/AdminPage';
import {OrdersTable} from '@/components/admin/OrdersTable';

function Stat({label, value, note}: {label: string; value: string; note?: string}) {
  return (
    <Card padding={5}>
      <VStack gap={1}>
        <Text type="supporting" color="secondary">{label}</Text>
        <Text type="display-3">{value}</Text>
        {note && <Text type="supporting" color="secondary">{note}</Text>}
      </VStack>
    </Card>
  );
}

async function Overview() {
  await requireStaff('/admin');
  const {orders, stats: s} = await adminDashboard();
  const revenue = site.currencies.filter((c) => s.revenueWeek[c]).map((c) => formatMoney(s.revenueWeek[c] as number, c));

  return (
    <VStack gap={8}>
      <Grid columns={{minWidth: 200, max: 4}} gap={4}>
        <Stat label="Orders today" value={String(s.ordersToday)} note={`${s.ordersWeek} in the last 7 days`} />
        <Stat label="Revenue, 7 days" value={revenue[0] ?? formatMoney(0, site.defaultCurrency)} note={revenue.slice(1).join(' · ') || undefined} />
        <Stat label="To fulfil" value={String(s.toFulfil)} note="Paid or being prepared" />
        <Stat label="Awaiting payment" value={String(s.awaitingPayment)} note="Payment not connected yet" />
      </Grid>

      <Grid columns={{minWidth: 340, max: 2}} gap={6} align="start">
        <VStack gap={3}>
          <HStack justify="between" align="center">
            <Heading level={2}>Recent orders</Heading>
            <Button label="All orders" size="sm" href="/admin/orders" />
          </HStack>
          {orders.length ? (
            <OrdersTable orders={orders.slice(0, 5)} isCompact />
          ) : (
            <EmptyState title="No orders yet" description="Orders placed on the storefront appear here." isCompact />
          )}
        </VStack>
        <VStack gap={3}>
          <HStack justify="between" align="center">
            <Heading level={2}>Low stock</Heading>
            <Button label="Products" size="sm" href="/admin/products" />
          </HStack>
          {s.lowStock.length ? (
            <List hasDividers edge="flush" density="compact">
              {s.lowStock.slice(0, 8).map((l) => (
                <ListItem
                  key={`${l.productId}-${l.variantLabel}`}
                  href={`/admin/products/${l.productId}`}
                  label={l.productName}
                  description={l.variantLabel || 'Single version'}
                  endContent={<Text color={l.stock === 0 ? 'secondary' : undefined}>{l.stock === 0 ? 'Sold out' : `${l.stock} left`}</Text>}
                />
              ))}
            </List>
          ) : (
            <EmptyState title="Stock looks healthy" isCompact />
          )}
        </VStack>
      </Grid>
    </VStack>
  );
}

export default function AdminOverviewPage() {
  return (
    <AdminPage title="Overview">
      <Suspense fallback={<Skeleton height={400} />}>
        <Overview />
      </Suspense>
    </AdminPage>
  );
}
