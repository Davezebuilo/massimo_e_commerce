import {Suspense} from 'react';
import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {Layout, LayoutContent} from '@astryxdesign/core/Layout';
import {VStack, HStack} from '@astryxdesign/core/Stack';
import {Grid} from '@astryxdesign/core/Grid';
import {Heading} from '@astryxdesign/core/Heading';
import {Text} from '@astryxdesign/core/Text';
import {Button} from '@astryxdesign/core/Button';
import {Banner} from '@astryxdesign/core/Banner';
import {Skeleton} from '@astryxdesign/core/Skeleton';
import {countries} from '@/config/regions';
import {getOrder} from '@/lib/api/orders';
import {OrderSummary} from '@/components/checkout/OrderSummary';

export const metadata: Metadata = {title: 'Order confirmed', robots: {index: false}};

type Props = PageProps<'/checkout/confirmation/[orderId]'>;

function Detail({title, lines}: {title: string; lines: (string | undefined)[]}) {
  return (
    <VStack gap={1}>
      <Text weight="medium">{title}</Text>
      {lines.filter(Boolean).map((l) => (
        <Text key={l} color="secondary">{l}</Text>
      ))}
    </VStack>
  );
}

async function Confirmation({params}: Pick<Props, 'params'>) {
  const order = await getOrder((await params).orderId);
  if (!order) notFound();
  const a = order.address;
  return (
    <Grid columns={{minWidth: 340, max: 2}} gap={10} align="start">
      <VStack gap={8}>
        <VStack gap={3}>
          <Text type="supporting" color="secondary">Order {order.number}</Text>
          <Heading level={1} type="display-2">Thank you, {a.fullName.split(' ')[0]}</Heading>
          <Text color="secondary">
            We’ve received your order and will email {order.email} when it ships.
          </Text>
        </VStack>
        {order.status === 'pending_payment' && (
          <Banner
            status="info"
            title="Test order"
            description="Payment isn’t connected yet, so nothing was charged. This order is kept only until the server restarts."
            collapsible={false}
          />
        )}
        <Grid columns={{minWidth: 200, max: 2}} gap={6}>
          <Detail
            title="Delivering to"
            lines={[a.fullName, a.line1, a.line2, [a.city, a.state, a.postcode].filter(Boolean).join(', '), countries.find((c) => c.code === a.country)?.name]}
          />
          <Detail
            title="Delivery"
            lines={[order.shippingMethod.label, order.shippingMethod.window, order.gift.wrap ? 'Gift wrapped' : undefined, order.gift.message ? `Note: “${order.gift.message}”` : undefined]}
          />
        </Grid>
        <VStack gap={3}>
          <Text weight="medium">Save your details for next time</Text>
          <Text color="secondary">Create an account to track this order and check out faster.</Text>
          <HStack gap={2} wrap="wrap">
            <Button label="Create account" variant="primary" href="/signup" />
            <Button label="Track this order" href={`/orders/${order.id}`} />
            <Button label="Continue shopping" variant="ghost" href="/" />
          </HStack>
        </VStack>
      </VStack>
      <OrderSummary
        currency={order.currency}
        lines={order.items.map((i) => ({
          key: i.variantId,
          name: i.name,
          optionLabel: i.optionLabel,
          quantity: i.quantity,
          lineTotal: i.unitPrice * i.quantity,
          image: i.image,
        }))}
        subtotal={order.subtotal}
        shipping={order.shipping}
        giftWrap={order.giftWrap}
        total={order.total}
      />
    </Grid>
  );
}

export default function ConfirmationPage({params}: Props) {
  return (
    <Layout height="auto" contentWidth={1100}>
      <LayoutContent isScrollable={false} padding={6}>
        <VStack paddingBlock={6}>
          <Suspense fallback={<Skeleton height={420} />}>
            <Confirmation params={params} />
          </Suspense>
        </VStack>
      </LayoutContent>
    </Layout>
  );
}
