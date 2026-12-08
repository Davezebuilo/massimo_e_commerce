import {Suspense} from 'react';
import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {departmentCopy} from '@/config/departments';
import {departments} from '@/lib/api/catalog';
import type {Department} from '@/lib/types';
import {ListingPage, ListingSkeleton} from '@/components/listing/ListingPage';

type Props = PageProps<'/[department]'>;

export function generateStaticParams() {
  return departments.map((department) => ({department}));
}

const asDepartment = (value: string) => departments.find((d) => d === value) as Department | undefined;

export async function generateMetadata({params}: Props): Promise<Metadata> {
  const department = asDepartment((await params).department);
  return department ? {title: departmentCopy[department].title, description: departmentCopy[department].intro} : {};
}

// params is read inside Suspense so all department links share one prefetched App Shell.
async function DepartmentListing({params, searchParams}: Props) {
  const department = asDepartment((await params).department);
  if (!department) notFound();
  return <ListingPage department={department} searchParams={searchParams} />;
}

export default function DepartmentPage(props: Props) {
  return (
    <Suspense fallback={<ListingSkeleton />}>
      <DepartmentListing {...props} />
    </Suspense>
  );
}
