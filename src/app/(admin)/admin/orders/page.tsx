import {Suspense} from 'react';
import type {Metadata} from 'next';
import {Skeleton} from '@astryxdesign/core/Skeleton';
import {requireStaff} from '@/lib/session';
import {adminListOrders} from '@/lib/api/admin';
import {AdminPage} from '@/components/admin/AdminPage';
import {OrdersList} from '@/components/admin/OrdersList';

export const metadata: Metadata = {title: 'Orders'};

async function Orders() {
  await requireStaff('/admin/orders');
  return <OrdersList orders={await adminListOrders()} />;
}

export default function AdminOrdersPage() {
  return (
    <AdminPage title="Orders" description="Orders are kept in memory until the backend connects.">
      <Suspense fallback={<Skeleton height={400} />}>
        <Orders />
      </Suspense>
    </AdminPage>
  );
}
