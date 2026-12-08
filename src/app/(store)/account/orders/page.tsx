import {Suspense} from 'react';
import {VStack} from '@astryxdesign/core/Stack';
import {Heading} from '@astryxdesign/core/Heading';
import {Button} from '@astryxdesign/core/Button';
import {EmptyState} from '@astryxdesign/core/EmptyState';
import {requireCustomer} from '@/lib/session';
import {listOrdersForCustomer} from '@/lib/api/orders';
import {OrderList} from '@/components/account/OrderList';
import {AccountSkeleton} from '@/components/account/AccountSkeleton';

async function Orders() {
  const customer = await requireCustomer('/account/orders');
  const orders = await listOrdersForCustomer(customer.id);
  return (
    <VStack gap={6}>
      <Heading level={1} type="display-2">Orders</Heading>
      {orders.length ? (
        <OrderList orders={orders} />
      ) : (
        <EmptyState
          title="No orders yet"
          description="Placed an order as a guest? Track it with your order number and email."
          actions={<Button label="Track a guest order" href="/orders/track" />}
        />
      )}
    </VStack>
  );
}

export default function OrdersPage() {
  return (
    <Suspense fallback={<AccountSkeleton />}>
      <Orders />
    </Suspense>
  );
}
