import {Suspense} from 'react';
import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {Skeleton} from '@astryxdesign/core/Skeleton';
import {requireStaff} from '@/lib/session';
import {adminGetProduct, adminListCategories} from '@/lib/api/admin';
import {listProjectImages} from '@/lib/api/adminProducts';
import {AdminPage} from '@/components/admin/AdminPage';
import {ProductEditor} from '@/components/admin/ProductEditor';

export const metadata: Metadata = {title: 'Edit product'};

type Props = PageProps<'/admin/products/[id]'>;

async function Editor({params}: Pick<Props, 'params'>) {
  const {id} = await params;
  await requireStaff(`/admin/products/${id}`);
  const [product, categories, projectImages] = await Promise.all([adminGetProduct(id), adminListCategories(), listProjectImages()]);
  if (!product) notFound();
  return <ProductEditor key={product.id} product={product} categories={categories} projectImages={projectImages} />;
}

export default function EditProductPage({params}: Props) {
  return (
    <AdminPage title="Edit product" width={1000}>
      <Suspense fallback={<Skeleton height={600} />}>
        <Editor params={params} />
      </Suspense>
    </AdminPage>
  );
}
