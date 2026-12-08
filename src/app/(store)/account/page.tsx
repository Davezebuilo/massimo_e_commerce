import {Suspense} from 'react';
import {VStack, HStack} from '@astryxdesign/core/Stack';
import {Heading} from '@astryxdesign/core/Heading';
import {Text} from '@astryxdesign/core/Text';
import {Button} from '@astryxdesign/core/Button';
import {EmptyState} from '@astryxdesign/core/EmptyState';
import {requireCustomer} from '@/lib/session';
import {listOrdersForCustomer} from '@/lib/api/orders';
import {OrderList} from '@/components/account/OrderList';
import {AccountSkeleton} from '@/components/account/AccountSkeleton';

async function Overview() {
  const customer = await requireCustomer('/account');
  const orders = await listOrdersForCustomer(customer.id);
  return (
    <VStack gap={8}>
      <VStack gap={2}>
        <Heading level={1} type="display-2">Hello, {customer.name.split(' ')[0]}</Heading>
        <Text color="secondary">{customer.email}</Text>
      </VStack>
      <VStack gap={4}>
        <HStack justify="between" align="center">
          <Heading level={2}>Recent orders</Heading>
          {orders.length > 3 && <Button label="All orders" size="sm" href="/account/orders" />}
        </HStack>
        {orders.length ? (
          <OrderList orders={orders.slice(0, 3)} />
        ) : (
          <EmptyState title="No orders yet" description="Orders you place while signed in will show here." actions={<Button label="Start shopping" href="/" />} />
        )}
      </VStack>
    </VStack>
  );
}

export default function AccountPage() {
  return (
    <Suspense fallback={<AccountSkeleton />}>
      <Overview />
    </Suspense>
  );
}
