import {Suspense} from 'react';
import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {Skeleton} from '@astryxdesign/core/Skeleton';
import {requireStaff} from '@/lib/session';
import {adminGetCollection, adminListProducts} from '@/lib/api/admin';
import {listProjectImages} from '@/lib/api/adminProducts';
import {AdminPage} from '@/components/admin/AdminPage';
import {CollectionEditor} from '@/components/admin/CollectionEditor';

export const metadata: Metadata = {title: 'Edit collection'};

type Props = PageProps<'/admin/collections/[id]'>;

async function Editor({params}: Pick<Props, 'params'>) {
  const {id} = await params;
  await requireStaff(`/admin/collections/${id}`);
  const [collection, products, projectImages] = await Promise.all([adminGetCollection(id), adminListProducts(), listProjectImages()]);
  if (!collection) notFound();
  return <CollectionEditor key={collection.id} collection={collection} products={products} projectImages={projectImages} />;
}

export default function EditCollectionPage({params}: Props) {
  return (
    <AdminPage title="Edit collection" width={860}>
      <Suspense fallback={<Skeleton height={500} />}>
        <Editor params={params} />
      </Suspense>
    </AdminPage>
  );
}
