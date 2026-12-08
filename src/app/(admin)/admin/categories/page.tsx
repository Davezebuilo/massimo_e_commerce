import {Suspense} from 'react';
import type {Metadata} from 'next';
import {Skeleton} from '@astryxdesign/core/Skeleton';
import {requireStaff} from '@/lib/session';
import {adminListCategories, adminListCollections, adminListProducts} from '@/lib/api/admin';
import {AdminPage} from '@/components/admin/AdminPage';
import {CategoryManager} from '@/components/admin/CategoryManager';

export const metadata: Metadata = {title: 'Categories & collections'};

async function Manager() {
  await requireStaff('/admin/categories');
  const [categories, collections, products] = await Promise.all([adminListCategories(), adminListCollections(), adminListProducts()]);
  return <CategoryManager categories={[...categories]} collections={[...collections]} products={products} />;
}

export default function CategoriesPage() {
  return (
    <AdminPage title="Categories & collections">
      <Suspense fallback={<Skeleton height={500} />}>
        <Manager />
      </Suspense>
    </AdminPage>
  );
}
