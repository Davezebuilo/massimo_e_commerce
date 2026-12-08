import type {Metadata} from 'next';
import {Layout, LayoutContent} from '@astryxdesign/core/Layout';
import {VStack} from '@astryxdesign/core/Stack';
import {Heading} from '@astryxdesign/core/Heading';
import {Text} from '@astryxdesign/core/Text';
import {WishlistGrid} from '@/components/wishlist/WishlistGrid';

export const metadata: Metadata = {title: 'Wishlist', robots: {index: false}};

export default function WishlistPage() {
  return (
    <Layout height="auto" contentWidth={1280}>
      <LayoutContent isScrollable={false} padding={6}>
        <VStack gap={8} paddingBlock={6}>
          <VStack gap={2}>
            <Heading level={1} type="display-2">Wishlist</Heading>
            {/* shortcut: saved on this device only until accounts sync it in Phase 3 */}
            <Text color="secondary">Saved on this device. Sign in later to keep it everywhere.</Text>
          </VStack>
          <WishlistGrid />
        </VStack>
      </LayoutContent>
    </Layout>
  );
}
