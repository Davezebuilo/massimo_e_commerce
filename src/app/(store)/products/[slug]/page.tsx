import {Suspense} from 'react';
import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {Layout, LayoutContent} from '@astryxdesign/core/Layout';
import {VStack} from '@astryxdesign/core/Stack';
import {Grid} from '@astryxdesign/core/Grid';
import {Heading} from '@astryxdesign/core/Heading';
import {Skeleton} from '@astryxdesign/core/Skeleton';
import {getProduct, listCategories, listProducts} from '@/lib/api/catalog';
import {ProductDetail} from '@/components/product/ProductDetail';
import {ProductGrid} from '@/components/product/ProductGrid';

type Props = PageProps<'/products/[slug]'>;

export async function generateStaticParams() {
  return (await listProducts()).map((p) => ({slug: p.slug}));
}

export async function generateMetadata({params}: Props): Promise<Metadata> {
  const product = await getProduct((await params).slug);
  if (!product) return {};
  return {
    title: product.name,
    description: product.description,
    openGraph: {images: product.images.slice(0, 1).map((i) => ({url: i.url, alt: i.alt}))},
  };
}

// params is read inside Suspense so every product link shares one prefetched App Shell.
async function ProductContent({params}: Pick<Props, 'params'>) {
  const product = await getProduct((await params).slug);
  if (!product) notFound();
  const [categories, related] = await Promise.all([
    listCategories(product.department),
    listProducts({department: product.department, limit: 5}),
  ]);
  const category = categories.find((c) => c.id === product.categoryId) ?? null;
  const others = related.filter((p) => p.id !== product.id).slice(0, 4);
  return (
    <VStack gap={10}>
      <ProductDetail product={product} category={category} />
      {others.length > 0 && (
        <VStack gap={6}>
          <Heading level={2}>You may also like</Heading>
          <ProductGrid products={others} />
        </VStack>
      )}
    </VStack>
  );
}

function ProductSkeleton() {
  return (
    <Grid columns={{minWidth: 320, max: 2}} gap={10} align="start">
      <Skeleton height={560} radius="none" />
      <VStack gap={4}>
        <Skeleton height={48} width="70%" />
        <Skeleton height={24} width={120} />
        <Skeleton height={80} />
        <Skeleton height={48} />
      </VStack>
    </Grid>
  );
}

export default function ProductPage({params}: Props) {
  return (
    <Layout height="auto" contentWidth={1200}>
      <LayoutContent isScrollable={false} padding={6}>
        <VStack paddingBlock={6}>
          <Suspense fallback={<ProductSkeleton />}>
            <ProductContent params={params} />
          </Suspense>
        </VStack>
      </LayoutContent>
    </Layout>
  );
}
