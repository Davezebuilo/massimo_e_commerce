import {Suspense} from 'react';
import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {departmentCopy} from '@/config/departments';
import {departments, getCategory, listCategories} from '@/lib/api/catalog';
import type {Department} from '@/lib/types';
import {ListingPage, ListingSkeleton} from '@/components/listing/ListingPage';

type Props = PageProps<'/[department]/[category]'>;

export async function generateStaticParams() {
  const all = await Promise.all(departments.map(listCategories));
  return all.flat().map((c) => ({department: c.department, category: c.slug}));
}

async function resolve(params: Props['params']) {
  const {department: d, category: slug} = await params;
  const department = departments.find((x) => x === d) as Department | undefined;
  const category = department ? await getCategory(department, slug) : null;
  return department && category ? {department, category} : null;
}

export async function generateMetadata({params}: Props): Promise<Metadata> {
  const found = await resolve(params);
  return found ? {title: `${found.category.name} · ${departmentCopy[found.department].title}`} : {};
}

// params is read inside Suspense so all category links share one prefetched App Shell.
async function CategoryListing({params, searchParams}: Props) {
  const found = await resolve(params);
  if (!found) notFound();
  return <ListingPage department={found.department} category={found.category} searchParams={searchParams} />;
}

export default function CategoryPage(props: Props) {
  return (
    <Suspense fallback={<ListingSkeleton />}>
      <CategoryListing {...props} />
    </Suspense>
  );
}
