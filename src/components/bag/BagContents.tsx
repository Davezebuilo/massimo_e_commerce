'use client';

import {VStack, HStack} from '@astryxdesign/core/Stack';
import {List, ListItem} from '@astryxdesign/core/List';
import {Text} from '@astryxdesign/core/Text';
import {Link} from '@astryxdesign/core/Link';
import {Button} from '@astryxdesign/core/Button';
import {NumberInput} from '@astryxdesign/core/NumberInput';
import {Skeleton} from '@astryxdesign/core/Skeleton';
import {EmptyState} from '@astryxdesign/core/EmptyState';
import {Divider} from '@astryxdesign/core/Divider';
import {formatMoney} from '@/lib/money';
import {useCurrency} from '@/lib/useCurrency';
import {MAX_PER_LINE, subtotal, type BagItem} from '@/lib/bag';
import {removeFromBag, setBagQuantity, useBagItems} from '@/lib/stores/bag';
import type {Currency} from '@/config/site';
import {ProductImage} from '@/components/product/ProductImage';

function stockNote(item: BagItem): string | null {
  if (item.stock === 0) return 'Sold out: remove to check out';
  if (item.quantity > item.stock) return `Only ${item.stock} left: quantity reduced at checkout`;
  return null;
}

function BagRow({item, currency, onNavigate}: {item: BagItem; currency: Currency; onNavigate?: () => void}) {
  const unit = item.prices[currency];
  const note = stockNote(item);
  return (
    <ListItem
      align="start"
      startContent={
        item.image && (
          <VStack width={72}>
            <ProductImage src={item.image.url} alt={item.image.alt} sizes="72px" />
          </VStack>
        )
      }
      label={
        <Link href={`/products/${item.slug}`} color="primary" onClick={onNavigate}>
          {item.name}
        </Link>
      }
      description={
        <VStack gap={2}>
          {item.optionLabel && <Text type="supporting" color="secondary">{item.optionLabel}</Text>}
          <Text type="supporting">{unit === undefined ? `Not sold in ${currency}` : formatMoney(unit, currency)}</Text>
          {note && <Text type="supporting" color="secondary">{note}</Text>}
          <HStack gap={2} align="center">
            <NumberInput
              label={`Quantity of ${item.name}`}
              isLabelHidden
              size="sm"
              value={item.quantity}
              onChange={(q) => setBagQuantity(item.variantId, q, item.stock)}
              min={1}
              max={Math.max(1, Math.min(item.stock, MAX_PER_LINE))}
              isIntegerOnly
              hasNumberSteppers
              isDisabled={item.stock === 0}
              width={96}
            />
            <Button label="Remove" variant="ghost" size="sm" onClick={() => removeFromBag(item.variantId)} />
          </HStack>
        </VStack>
      }
      endContent={
        unit !== undefined && item.stock > 0 && (
          <Text>{formatMoney(unit * Math.min(item.quantity, item.stock), currency)}</Text>
        )
      }
    />
  );
}

type Props = {
  /** Closes the drawer when a link inside is followed. */
  onNavigate?: () => void;
};

export function BagContents({onNavigate}: Props) {
  const currency = useCurrency();
  const {items, isLoading} = useBagItems();

  if (isLoading && items.length === 0) {
    return (
      <VStack gap={4}>
        <Skeleton height={96} />
        <Skeleton height={96} index={1} />
      </VStack>
    );
  }

  if (items.length === 0) {
    return (
      <EmptyState
        title="Your bag is empty"
        description="Pieces you add will wait here."
        actions={
          <HStack gap={2}>
            <Button label="Shop clothing" href="/clothing" onClick={onNavigate} />
            <Button label="Shop jewelry" href="/jewelry" onClick={onNavigate} />
          </HStack>
        }
      />
    );
  }

  const total = subtotal(items, currency);
  const canCheckout = total.isComplete && total.amount > 0;

  return (
    <VStack gap={6}>
      <List hasDividers edge="flush">
        {items.map((item) => (
          <BagRow key={item.variantId} item={item} currency={currency} onNavigate={onNavigate} />
        ))}
      </List>
      <Divider />
      <VStack gap={2}>
        <HStack justify="between">
          <Text weight="medium">Subtotal</Text>
          <Text weight="medium">{formatMoney(total.amount, currency)}</Text>
        </HStack>
        <Text type="supporting" color="secondary">
          {total.isComplete
            ? 'Delivery and gift wrapping are added at checkout.'
            : `Some pieces are not sold in ${currency}. Switch currency in the footer or remove them.`}
        </Text>
      </VStack>
      <Button label="Checkout" variant="primary" size="lg" href="/checkout" isDisabled={!canCheckout} onClick={onNavigate} />
    </VStack>
  );
}
