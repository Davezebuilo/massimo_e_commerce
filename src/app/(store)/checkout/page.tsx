import type {Metadata} from 'next';
import {Layout, LayoutContent} from '@astryxdesign/core/Layout';
import {VStack} from '@astryxdesign/core/Stack';
import {Heading} from '@astryxdesign/core/Heading';
import {CheckoutFlow} from '@/components/checkout/CheckoutFlow';
import {getSettings} from '@/lib/api/settings';

export const metadata: Metadata = {title: 'Checkout', robots: {index: false}};

export default async function CheckoutPage() {
  const settings = await getSettings();
  return (
    <Layout height="auto" contentWidth={1100}>
      <LayoutContent isScrollable={false} padding={6}>
        <VStack gap={8} paddingBlock={6}>
          <Heading level={1} type="display-2">Checkout</Heading>
          <CheckoutFlow shipping={settings.shipping} giftWrapFee={settings.giftWrapFee} />
        </VStack>
      </LayoutContent>
    </Layout>
  );
}
