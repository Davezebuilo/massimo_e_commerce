import {Suspense} from 'react';
import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {Layout, LayoutContent} from '@astryxdesign/core/Layout';
import {VStack} from '@astryxdesign/core/Stack';
import {Skeleton} from '@astryxdesign/core/Skeleton';
import {getOrder} from '@/lib/api/orders';
import {OrderDetail} from '@/components/account/OrderDetail';

export const metadata: Metadata = {title: 'Your order', robots: {index: false}};

type Props = PageProps<'/orders/[id]'>;

// Reached from the confirmation page or guest tracking; the id is unguessable, like a receipt link.
async function GuestOrder({params}: Pick<Props, 'params'>) {
  const order = await getOrder((await params).id);
  if (!order) notFound();
  return <OrderDetail order={order} />;
}

export default function GuestOrderPage({params}: Props) {
  return (
    <Layout height="auto" contentWidth={1100}>
      <LayoutContent isScrollable={false} padding={6}>
        <VStack paddingBlock={6}>
          <Suspense fallback={<Skeleton height={420} />}>
            <GuestOrder params={params} />
          </Suspense>
        </VStack>
      </LayoutContent>
    </Layout>
  );
}
