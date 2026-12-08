import type {Metadata} from 'next';
import {Layout, LayoutContent} from '@astryxdesign/core/Layout';
import {VStack} from '@astryxdesign/core/Stack';
import {Heading} from '@astryxdesign/core/Heading';
import {CheckoutFlow} from '@/components/checkout/CheckoutFlow';

export const metadata: Metadata = {title: 'Checkout', robots: {index: false}};

export default function CheckoutPage() {
  return (
    <Layout height="auto" contentWidth={1100}>
      <LayoutContent isScrollable={false} padding={6}>
        <VStack gap={8} paddingBlock={6}>
          <Heading level={1} type="display-2">Checkout</Heading>
          <CheckoutFlow />
        </VStack>
      </LayoutContent>
    </Layout>
  );
}
