import {VStack} from '@astryxdesign/core/Stack';
import {Grid} from '@astryxdesign/core/Grid';
import {Heading} from '@astryxdesign/core/Heading';
import {Text} from '@astryxdesign/core/Text';
import {Link} from '@astryxdesign/core/Link';
import {Banner} from '@astryxdesign/core/Banner';
import {Step, Stepper} from '@astryxdesign/core/Stepper';
import type {Order} from '@/lib/types';
import {countries} from '@/config/regions';
import {formatDate, statusLabels, trackingStepIndex, trackingSteps} from '@/lib/account';
import {OrderSummary} from '@/components/checkout/OrderSummary';

/** Order status timeline, delivery details and summary; used in the account and for guest tracking. */
export function OrderDetail({order}: {order: Order}) {
  const current = trackingStepIndex(order.status);
  const eventAt = (status: string) => order.events.find((e) => e.status === status)?.at;
  const a = order.address;

  return (
    <Grid columns={{minWidth: 320, max: 2}} gap={10} align="start">
      <VStack gap={8}>
        <VStack gap={2}>
          <Text type="label" color="secondary">PLACED {formatDate(order.createdAt).toUpperCase()}</Text>
          <Heading level={1} type="display-2">Order {order.number}</Heading>
          <Text color="secondary">{statusLabels[order.status] ?? order.status}</Text>
        </VStack>

        {current === -1 ? (
          <Banner status="warning" title={`This order was ${order.status}.`} description="Contact us if you have questions about it." collapsible={false} />
        ) : (
          <Stepper activeStep={current} orientation="vertical" label="Order progress">
            {trackingSteps.map((s, i) => {
              const at = eventAt(s.status);
              return <Step key={s.status} step={i} label={s.label} description={at ? formatDate(at) : undefined} />;
            })}
          </Stepper>
        )}

        {order.tracking && (
          <VStack gap={1}>
            <Text weight="medium">Tracking</Text>
            <Text color="secondary">
              {order.tracking.carrier} · {order.tracking.number}
            </Text>
            {order.tracking.url && (
              <Link href={order.tracking.url} isExternalLink>
                Track with {order.tracking.carrier}
              </Link>
            )}
          </VStack>
        )}

        <Grid columns={{minWidth: 200, max: 2}} gap={6}>
          <VStack gap={1}>
            <Text weight="medium">Delivering to</Text>
            {[a.fullName, a.line1, a.line2, [a.city, a.state, a.postcode].filter(Boolean).join(', '), countries.find((c) => c.code === a.country)?.name]
              .filter(Boolean)
              .map((l) => (
                <Text key={l} color="secondary">{l}</Text>
              ))}
          </VStack>
          <VStack gap={1}>
            <Text weight="medium">Delivery</Text>
            <Text color="secondary">{order.shippingMethod.label}</Text>
            <Text color="secondary">{order.shippingMethod.window}</Text>
            {order.gift.wrap && <Text color="secondary">Gift wrapped</Text>}
          </VStack>
        </Grid>
      </VStack>

      <OrderSummary
        currency={order.currency}
        lines={order.items.map((i) => ({key: i.variantId, name: i.name, optionLabel: i.optionLabel, quantity: i.quantity, lineTotal: i.unitPrice * i.quantity, image: i.image}))}
        subtotal={order.subtotal}
        shipping={order.shipping}
        giftWrap={order.giftWrap}
        total={order.total}
      />
    </Grid>
  );
}
