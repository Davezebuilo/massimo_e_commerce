import {Suspense} from 'react';
import {notFound} from 'next/navigation';
import {requireCustomer} from '@/lib/session';
import {getOrderForCustomer} from '@/lib/api/orders';
import {OrderDetail} from '@/components/account/OrderDetail';
import {AccountSkeleton} from '@/components/account/AccountSkeleton';

type Props = PageProps<'/account/orders/[id]'>;

async function Detail({params}: Pick<Props, 'params'>) {
  const {id} = await params;
  const customer = await requireCustomer(`/account/orders/${id}`);
  const order = await getOrderForCustomer(customer.id, id);
  if (!order) notFound();
  return <OrderDetail order={order} />;
}

export default function AccountOrderPage({params}: Props) {
  return (
    <Suspense fallback={<AccountSkeleton />}>
      <Detail params={params} />
    </Suspense>
  );
}
