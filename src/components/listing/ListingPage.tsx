import {Suspense} from 'react';
import {cookies} from 'next/headers';
import {Layout, LayoutContent} from '@astryxdesign/core/Layout';
import {VStack, HStack} from '@astryxdesign/core/Stack';
import {Grid} from '@astryxdesign/core/Grid';
import {Heading} from '@astryxdesign/core/Heading';
import {Text} from '@astryxdesign/core/Text';
import {Button} from '@astryxdesign/core/Button';
import {Skeleton} from '@astryxdesign/core/Skeleton';
import {EmptyState} from '@astryxdesign/core/EmptyState';
import {departmentCopy} from '@/config/departments';
import {listCategories, listFacets, listProducts} from '@/lib/api/catalog';
import {CURRENCY_COOKIE, parseCurrency} from '@/lib/currency';
import {filtersFromSearchParams} from '@/lib/filtering';
import type {Category, Department, ProductScope} from '@/lib/types';
import {ProductGrid} from '@/components/product/ProductGrid';
import {ListingToolbar} from './ListingToolbar';

type SearchParams = Promise<Record<string, string | string[] | undefined>>;
type Props = {department: Department; category?: Category; searchParams: SearchParams};

type Params = Record<string, string | string[] | undefined>;

/**
 * Toolbar, filters and product grid for any scope (department, category, collection, search).
 * Reads the currency cookie, so render it inside Suspense.
 */
export async function ListingResults({
  scope,
  params,
  clearHref,
  preserved,
  empty,
}: {
  scope: ProductScope;
  params: Params;
  clearHref: string;
  preserved?: Record<string, string>;
  /** Shown when the scope itself has no products (as opposed to filters hiding them). */
  empty?: React.ReactNode;
}) {
  const [facets, jar] = await Promise.all([listFacets(scope), cookies()]);
  const filters = filtersFromSearchParams(params, facets);
  const products = await listProducts({...scope, ...filters, currency: parseCurrency(jar.get(CURRENCY_COOKIE)?.value)});
  const hasFilters = Object.keys(filters.options ?? {}).length > 0 || !!filters.inStockOnly;
  const emptyScope = empty ?? (
    <EmptyState title="Nothing here yet" description="New pieces arrive often. Browse the full collection meanwhile." actions={<Button label="Shop all" href="/" />} />
  );
  // Nothing in scope at all: no toolbar, just the empty state.
  if (products.length === 0 && !hasFilters) return emptyScope;

  return (
    <VStack gap={6}>
      <ListingToolbar
        facets={facets}
        filters={{options: filters.options ?? {}, inStockOnly: !!filters.inStockOnly, sort: filters.sort ?? 'featured'}}
        resultCount={products.length}
        preserved={preserved}
      />
      {products.length ? (
        <ProductGrid products={products} />
      ) : (
        <EmptyState
          title="Nothing matches these filters"
          description="Try removing a filter to see more pieces."
          actions={<Button label="Clear filters" href={clearHref} />}
        />
      )}
    </VStack>
  );
}

async function Results({department, category, searchParams}: Props) {
  const params = await searchParams;
  const base = category ? `/${department}/${category.slug}` : `/${department}`;
  return <ListingResults scope={{department, categorySlug: category?.slug}} params={params} clearHref={base} />;
}

export function ResultsSkeleton() {
  return (
    <VStack gap={6}>
      <Skeleton height={32} width={200} />
      <Grid columns={{minWidth: 150, max: 4}} columnGap={4} rowGap={8}>
        {[0, 1, 2, 3].map((i) => (
          <VStack key={i} gap={2}>
            <Skeleton height={320} radius="none" index={i} />
            <Skeleton height={16} width="60%" index={i} />
          </VStack>
        ))}
      </Grid>
    </VStack>
  );
}

/** Route-level fallback: lets every department/category link share one instant App Shell. */
export function ListingSkeleton() {
  return (
    <Layout height="auto" contentWidth={1280}>
      <LayoutContent isScrollable={false} padding={6}>
        <VStack gap={8} paddingBlock={6}>
          <VStack gap={3}>
            <Skeleton height={56} width={260} />
            <Skeleton height={20} width={420} />
          </VStack>
          <ResultsSkeleton />
        </VStack>
      </LayoutContent>
    </Layout>
  );
}

export async function ListingPage({department, category, searchParams}: Props) {
  const categories = await listCategories(department);
  const copy = departmentCopy[department];
  return (
    <Layout height="auto" contentWidth={1280}>
      <LayoutContent isScrollable={false} padding={6}>
        <VStack gap={8} paddingBlock={6}>
          <VStack gap={3}>
            {category && (
              <Text type="label" color="secondary">
                {copy.title.toUpperCase()}
              </Text>
            )}
            <Heading level={1} type="display-2">
              {category?.name ?? copy.title}
            </Heading>
            {!category && <Text color="secondary">{copy.intro}</Text>}
          </VStack>
          <HStack gap={2} wrap="wrap">
            <Button label="All" size="sm" variant={category ? 'secondary' : 'primary'} href={`/${department}`} />
            {categories.map((c) => (
              <Button
                key={c.id}
                label={c.name}
                size="sm"
                variant={c.id === category?.id ? 'primary' : 'secondary'}
                href={`/${department}/${c.slug}`}
              />
            ))}
          </HStack>
          <Suspense fallback={<ResultsSkeleton />}>
            <Results department={department} category={category} searchParams={searchParams} />
          </Suspense>
        </VStack>
      </LayoutContent>
    </Layout>
  );
}
