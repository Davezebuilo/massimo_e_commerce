import {Suspense} from 'react';
import type {Metadata} from 'next';
import {Button} from '@astryxdesign/core/Button';
import {Skeleton} from '@astryxdesign/core/Skeleton';
import {requireStaff} from '@/lib/session';
import {adminListCategories, adminListProducts} from '@/lib/api/admin';
import {AdminPage} from '@/components/admin/AdminPage';
import {ProductsTable} from '@/components/admin/ProductsTable';

export const metadata: Metadata = {title: 'Products'};

async function Products() {
  await requireStaff('/admin/products');
  const [products, categories] = await Promise.all([adminListProducts(), adminListCategories()]);
  return <ProductsTable products={products} categories={categories} />;
}

export default function AdminProductsPage() {
  return (
    <AdminPage title="Products" actions={<Button label="New product" variant="primary" href="/admin/products/new" />}>
      <Suspense fallback={<Skeleton height={400} />}>
        <Products />
      </Suspense>
    </AdminPage>
  );
}
