import {Card} from '@astryxdesign/core/Card';
import {VStack, HStack} from '@astryxdesign/core/Stack';
import {Heading} from '@astryxdesign/core/Heading';
import {Text} from '@astryxdesign/core/Text';
import {Divider} from '@astryxdesign/core/Divider';
import {formatMoney} from '@/lib/money';
import type {Currency} from '@/config/site';
import {ProductImage} from '@/components/product/ProductImage';

export type SummaryLine = {key: string; name: string; optionLabel: string; quantity: number; lineTotal: number; image?: {url: string; alt: string}};

type Props = {
  lines: SummaryLine[];
  currency: Currency;
  subtotal: number;
  /** null until an address picks a delivery option. */
  shipping: number | null;
  giftWrap: number;
  total: number;
};

function Row({label, value, isStrong}: {label: string; value: string; isStrong?: boolean}) {
  return (
    <HStack justify="between">
      <Text weight={isStrong ? 'medium' : undefined} color={isStrong ? undefined : 'secondary'}>{label}</Text>
      <Text weight={isStrong ? 'medium' : undefined}>{value}</Text>
    </HStack>
  );
}

/** Shared by checkout (live) and the confirmation page (from the saved order). */
export function OrderSummary({lines, currency, subtotal, shipping, giftWrap, total}: Props) {
  const fmt = (n: number) => formatMoney(n, currency);
  return (
    <Card variant="muted" padding={6}>
      <VStack gap={5}>
        <Heading level={2}>Order summary</Heading>
        <VStack gap={4}>
          {lines.map((l) => (
            <HStack key={l.key} gap={3} align="start">
              {l.image && (
                <VStack width={56}>
                  <ProductImage src={l.image.url} alt={l.image.alt} sizes="56px" />
                </VStack>
              )}
              <VStack gap={0.5} width="100%">
                <Text weight="medium">{l.name}</Text>
                <Text type="supporting" color="secondary">
                  {[l.optionLabel, `Qty ${l.quantity}`].filter(Boolean).join(' · ')}
                </Text>
              </VStack>
              <Text>{fmt(l.lineTotal)}</Text>
            </HStack>
          ))}
        </VStack>
        <Divider />
        <VStack gap={2}>
          <Row label="Subtotal" value={fmt(subtotal)} />
          <Row label="Delivery" value={shipping === null ? 'Calculated after address' : shipping === 0 ? 'Free' : fmt(shipping)} />
          {giftWrap > 0 && <Row label="Gift wrapping" value={fmt(giftWrap)} />}
        </VStack>
        <Divider />
        <Row label="Total" value={fmt(total)} isStrong />
        <Text type="supporting" color="secondary">Prices include VAT where applicable.</Text>
      </VStack>
    </Card>
  );
}
