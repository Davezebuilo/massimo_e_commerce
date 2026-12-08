import {Suspense} from 'react';
import type {Metadata} from 'next';
import {Layout, LayoutContent} from '@astryxdesign/core/Layout';
import {VStack, HStack} from '@astryxdesign/core/Stack';
import {Heading} from '@astryxdesign/core/Heading';
import {Text} from '@astryxdesign/core/Text';
import {Button} from '@astryxdesign/core/Button';
import {Skeleton} from '@astryxdesign/core/Skeleton';
import {EmptyState} from '@astryxdesign/core/EmptyState';
import {listCategories} from '@/lib/api/catalog';
import {ListingResults, ResultsSkeleton} from '@/components/listing/ListingPage';
import {SearchBox} from '@/components/search/SearchBox';

export const metadata: Metadata = {title: 'Search', robots: {index: false}};

type Props = PageProps<'/search'>;

async function Suggestions() {
  const [clothing, jewelry] = await Promise.all([listCategories('clothing'), listCategories('jewelry')]);
  return (
    <VStack gap={3}>
      <Text color="secondary">Or browse a category</Text>
      <HStack gap={2} wrap="wrap">
        {[...clothing, ...jewelry].map((c) => (
          <Button key={c.id} label={c.name} size="sm" href={`/${c.department}/${c.slug}`} />
        ))}
      </HStack>
    </VStack>
  );
}

async function Results({searchParams}: Pick<Props, 'searchParams'>) {
  const params = await searchParams;
  const q = (Array.isArray(params.q) ? params.q[0] : params.q)?.trim() ?? '';
  if (!q) return <Suggestions />;
  return (
    <VStack gap={6}>
      <Heading level={2}>Results for “{q}”</Heading>
      <ListingResults
        scope={{query: q}}
        params={params}
        clearHref={`/search?q=${encodeURIComponent(q)}`}
        preserved={{q}}
        empty={
          <VStack gap={6}>
            <EmptyState title={`No results for “${q}”`} description="Check the spelling or try a broader word, like “ring” or “dress”." />
            <Suggestions />
          </VStack>
        }
      />
    </VStack>
  );
}

export default function SearchPage({searchParams}: Props) {
  return (
    <Layout height="auto" contentWidth={1280}>
      <LayoutContent isScrollable={false} padding={6}>
        <VStack gap={8} paddingBlock={6}>
          <Heading level={1} type="display-2">Search</Heading>
          {/* SearchBox reads ?q= with useSearchParams, which needs its own boundary. */}
          <Suspense fallback={<Skeleton height={40} />}>
            <SearchBox />
          </Suspense>
          <Suspense fallback={<ResultsSkeleton />}>
            <Results searchParams={searchParams} />
          </Suspense>
        </VStack>
      </LayoutContent>
    </Layout>
  );
}
