import {Suspense} from 'react';
import type {Metadata} from 'next';
import {Skeleton} from '@astryxdesign/core/Skeleton';
import {requireStaff} from '@/lib/session';
import {adminListCustomers} from '@/lib/api/admin';
import {AdminPage} from '@/components/admin/AdminPage';
import {CustomersTable} from '@/components/admin/CustomersTable';

export const metadata: Metadata = {title: 'Customers'};

async function Customers() {
  await requireStaff('/admin/customers');
  return <CustomersTable customers={await adminListCustomers()} />;
}

export default function CustomersPage() {
  return (
    <AdminPage title="Customers" description="Customer accounts. Guest checkouts appear under Orders.">
      <Suspense fallback={<Skeleton height={400} />}>
        <Customers />
      </Suspense>
    </AdminPage>
  );
}
