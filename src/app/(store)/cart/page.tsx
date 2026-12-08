import type {Metadata} from 'next';
import {Layout, LayoutContent} from '@astryxdesign/core/Layout';
import {VStack} from '@astryxdesign/core/Stack';
import {Heading} from '@astryxdesign/core/Heading';
import {BagContents} from '@/components/bag/BagContents';

export const metadata: Metadata = {title: 'Your bag', robots: {index: false}};

export default function CartPage() {
  return (
    <Layout height="auto" contentWidth={720}>
      <LayoutContent isScrollable={false} padding={6}>
        <VStack gap={8} paddingBlock={6}>
          <Heading level={1} type="display-2">Your bag</Heading>
          <BagContents />
        </VStack>
      </LayoutContent>
    </Layout>
  );
}
