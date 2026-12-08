import {Suspense} from 'react';
import type {Metadata} from 'next';
import {Skeleton} from '@astryxdesign/core/Skeleton';
import {requireStaff} from '@/lib/session';
import {adminListCategories} from '@/lib/api/admin';
import {listProjectImages} from '@/lib/api/adminProducts';
import {AdminPage} from '@/components/admin/AdminPage';
import {ProductEditor} from '@/components/admin/ProductEditor';

export const metadata: Metadata = {title: 'New product'};

async function Editor() {
  await requireStaff('/admin/products/new');
  const [categories, projectImages] = await Promise.all([adminListCategories(), listProjectImages()]);
  return <ProductEditor categories={categories} projectImages={projectImages} />;
}

export default function NewProductPage() {
  return (
    <AdminPage title="New product" width={1000}>
      <Suspense fallback={<Skeleton height={600} />}>
        <Editor />
      </Suspense>
    </AdminPage>
  );
}
