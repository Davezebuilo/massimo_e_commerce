import {Suspense} from 'react';
import type {Metadata} from 'next';
import {Skeleton} from '@astryxdesign/core/Skeleton';
import {requireStaff} from '@/lib/session';
import {adminListProducts} from '@/lib/api/admin';
import {listProjectImages} from '@/lib/api/adminProducts';
import {AdminPage} from '@/components/admin/AdminPage';
import {CollectionEditor} from '@/components/admin/CollectionEditor';

export const metadata: Metadata = {title: 'New collection'};

async function Editor() {
  await requireStaff('/admin/collections/new');
  const [products, projectImages] = await Promise.all([adminListProducts(), listProjectImages()]);
  return <CollectionEditor products={products} projectImages={projectImages} />;
}

export default function NewCollectionPage() {
  return (
    <AdminPage title="New collection" width={860}>
      <Suspense fallback={<Skeleton height={500} />}>
        <Editor />
      </Suspense>
    </AdminPage>
  );
}
