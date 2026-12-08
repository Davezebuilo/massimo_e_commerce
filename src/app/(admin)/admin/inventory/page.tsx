import {Suspense} from 'react';
import type {Metadata} from 'next';
import {Skeleton} from '@astryxdesign/core/Skeleton';
import {requireStaff} from '@/lib/session';
import {adminListProducts} from '@/lib/api/admin';
import {AdminPage} from '@/components/admin/AdminPage';
import {InventoryTable} from '@/components/admin/InventoryTable';

export const metadata: Metadata = {title: 'Inventory'};

async function Inventory() {
  await requireStaff('/admin/inventory');
  return <InventoryTable products={await adminListProducts()} />;
}

export default function InventoryPage() {
  return (
    <AdminPage title="Inventory" description="Stock for every version in one place.">
      <Suspense fallback={<Skeleton height={500} />}>
        <Inventory />
      </Suspense>
    </AdminPage>
  );
}
