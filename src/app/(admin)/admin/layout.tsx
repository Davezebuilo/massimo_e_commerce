import {Suspense} from 'react';
import type {Metadata} from 'next';
import {Skeleton} from '@astryxdesign/core/Skeleton';
import {requireStaff} from '@/lib/session';
import {AdminShell} from '@/components/admin/AdminShell';

export const metadata: Metadata = {title: {default: 'Admin', template: '%s · Admin'}, robots: {index: false, follow: false}};

// The frame reads the session (and the nav reads the pathname), so it renders inside Suspense.
async function AdminFrame({children}: {children: React.ReactNode}) {
  const staff = await requireStaff('/admin');
  return (
    <AdminShell name={staff.name} role={staff.role}>
      {children}
    </AdminShell>
  );
}

export default function AdminLayout({children}: {children: React.ReactNode}) {
  return (
    <Suspense fallback={<Skeleton height="100dvh" radius="none" />}>
      <AdminFrame>{children}</AdminFrame>
    </Suspense>
  );
}
