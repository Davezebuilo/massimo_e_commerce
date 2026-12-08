import {Suspense} from 'react';
import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {Layout, LayoutContent} from '@astryxdesign/core/Layout';
import {VStack} from '@astryxdesign/core/Stack';
import {Heading} from '@astryxdesign/core/Heading';
import {Text} from '@astryxdesign/core/Text';
import {collectionScope, getCollection, listCollections} from '@/lib/api/catalog';
import {ListingResults, ListingSkeleton, ResultsSkeleton} from '@/components/listing/ListingPage';

type Props = PageProps<'/collections/[slug]'>;

export async function generateStaticParams() {
  return (await listCollections()).map((c) => ({slug: c.slug}));
}

export async function generateMetadata({params}: Props): Promise<Metadata> {
  const collection = await getCollection((await params).slug);
  return collection ? {title: collection.name, description: collection.description} : {};
}

async function Results({slug, searchParams}: {slug: string; searchParams: Props['searchParams']}) {
  const collection = await getCollection(slug);
  if (!collection) return null;
  return <ListingResults scope={collectionScope(collection)} params={await searchParams} clearHref={`/collections/${slug}`} />;
}

// params is read inside Suspense so every collection link shares one prefetched App Shell.
async function CollectionContent({params, searchParams}: Props) {
  const {slug} = await params;
  const collection = await getCollection(slug);
  if (!collection) notFound();
  return (
    <Layout height="auto" contentWidth={1280}>
      <LayoutContent isScrollable={false} padding={6}>
        <VStack gap={8} paddingBlock={6}>
          <VStack gap={3}>
            <Text type="supporting" color="secondary">Collection</Text>
            <Heading level={1} type="display-2">{collection.name}</Heading>
            <Text color="secondary">{collection.description}</Text>
          </VStack>
          <Suspense fallback={<ResultsSkeleton />}>
            <Results slug={slug} searchParams={searchParams} />
          </Suspense>
        </VStack>
      </LayoutContent>
    </Layout>
  );
}

export default function CollectionPage(props: Props) {
  return (
    <Suspense fallback={<ListingSkeleton />}>
      <CollectionContent {...props} />
    </Suspense>
  );
}
