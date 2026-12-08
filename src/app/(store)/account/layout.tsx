import {Suspense} from 'react';
import type {Metadata} from 'next';
import {Layout, LayoutContent} from '@astryxdesign/core/Layout';
import {VStack} from '@astryxdesign/core/Stack';
import {Skeleton} from '@astryxdesign/core/Skeleton';
import {AccountNav} from '@/components/account/AccountNav';

export const metadata: Metadata = {title: 'Your account', robots: {index: false}};

export default function AccountLayout({children}: {children: React.ReactNode}) {
  return (
    <Layout height="auto" contentWidth={1100}>
      <LayoutContent isScrollable={false} padding={6}>
        <VStack gap={8} paddingBlock={6}>
          {/* The nav reads the pathname (URL data), which must sit inside Suspense on dynamic routes. */}
          <Suspense fallback={<Skeleton height={32} width={420} />}>
            <AccountNav />
          </Suspense>
          {children}
        </VStack>
      </LayoutContent>
    </Layout>
  );
}
