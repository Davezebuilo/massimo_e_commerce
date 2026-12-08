'use client';

import {useState} from 'react';
import {VStack, HStack} from '@astryxdesign/core/Stack';
import {Grid} from '@astryxdesign/core/Grid';
import {Heading} from '@astryxdesign/core/Heading';
import {Text} from '@astryxdesign/core/Text';
import {Button} from '@astryxdesign/core/Button';
import {IconButton} from '@astryxdesign/core/IconButton';
import {Icon} from '@astryxdesign/core/Icon';
import {NumberInput} from '@astryxdesign/core/NumberInput';
import {SegmentedControl, SegmentedControlItem} from '@astryxdesign/core/SegmentedControl';
import {SelectableCard} from '@astryxdesign/core/SelectableCard';
import {Collapsible, CollapsibleGroup} from '@astryxdesign/core/Collapsible';
import {Divider} from '@astryxdesign/core/Divider';
import {Link} from '@astryxdesign/core/Link';
import {HeartIcon} from '@heroicons/react/24/outline';
import {HeartIcon as HeartSolidIcon} from '@heroicons/react/24/solid';
import type {Category, Product} from '@/lib/types';
import {formatMoney} from '@/lib/money';
import {useCurrency} from '@/lib/useCurrency';
import {choose, defaultSelection, findVariant, isAvailable, selectableOptions, type Selection} from '@/lib/variants';
import {MAX_PER_LINE} from '@/lib/bag';
import {addToBag} from '@/lib/stores/bag';
import {toggleWishlist, useWishlist} from '@/lib/stores/wishlist';
import {deliveryAndReturns} from '@/config/policies';
import {useBagDrawer} from '@/components/bag/BagDrawer';
import {ProductImage} from './ProductImage';
import {FinishChip} from './FinishChip';
import {swatchOptions} from '@/config/swatches';

type Props = {product: Product; category: Category | null};

function Gallery({product, activeIndex, onSelect}: {product: Product; activeIndex: number; onSelect: (i: number) => void}) {
  const active = product.images[activeIndex] ?? product.images[0];
  return (
    <VStack gap={3}>
      {active && <ProductImage src={active.url} alt={active.alt} sizes="(min-width: 768px) 50vw, 100vw" isPriority />}
      {product.images.length > 1 && (
        <Grid columns={4} gap={2}>
          {product.images.map((img, i) => (
            <SelectableCard
              key={img.url}
              label={`Show image: ${img.alt}`}
              isSelected={i === activeIndex}
              onChange={() => onSelect(i)}
              variant="transparent"
              padding={0}>
              <ProductImage src={img.url} alt="" ratio={1} sizes="120px" />
            </SelectableCard>
          ))}
        </Grid>
      )}
    </VStack>
  );
}

export function ProductDetail({product, category}: Props) {
  const currency = useCurrency();
  const wishlist = useWishlist();
  const {open: openBag} = useBagDrawer();
  const [selection, setSelection] = useState<Selection>(() => defaultSelection(product));
  const [quantity, setQuantity] = useState(1);
  const [imageIndex, setImageIndex] = useState(0);

  const variant = findVariant(product, selection);
  const price = variant?.prices[currency];
  const maxQuantity = Math.min(variant?.stock ?? 0, MAX_PER_LINE);
  const isSaved = wishlist.includes(product.id);

  const select = (name: string, value: string) => {
    const next = choose(product, selection, name, value);
    setSelection(next);
    setQuantity(1);
    // Show the photo of the chosen finish or colour when there is one.
    const match = product.images.findIndex((img) => img.optionValue && Object.values(next).includes(img.optionValue));
    if (match >= 0) setImageIndex(match);
  };

  const add = () => {
    if (!variant || maxQuantity === 0) return;
    addToBag({productId: product.id, variantId: variant.id, quantity}, variant.stock);
    openBag(); // the drawer confirms what was added, as on ITURA
  };

  const stockNote =
    !variant || variant.stock === 0
      ? 'Sold out'
      : variant.stock <= variant.lowStockThreshold
        ? `Only ${variant.stock} left`
        : 'In stock, ready to ship';

  return (
    <Grid columns={{minWidth: 320, max: 2}} gap={10} align="start">
      <Gallery product={product} activeIndex={imageIndex} onSelect={setImageIndex} />

      <VStack gap={6}>
        <VStack gap={3}>
          <HStack gap={1} wrap="wrap">
            <Link href={`/${product.department}`} color="secondary" type="supporting">
              {product.department === 'clothing' ? 'Clothing' : 'Jewelry'}
            </Link>
            {category && (
              <>
                <Text type="supporting" color="secondary">/</Text>
                <Link href={`/${product.department}/${category.slug}`} color="secondary" type="supporting">
                  {category.name}
                </Link>
              </>
            )}
          </HStack>
          <Heading level={1} type="display-2">{product.name}</Heading>
          <Text type="large" color={price ? 'accent' : 'secondary'}>{price ? formatMoney(price.amount, currency) : `Unavailable in ${currency}`}</Text>
        </VStack>

        <Text color="secondary" textWrap="pretty">{product.description}</Text>

        {selectableOptions(product).map((option) => (
          <VStack key={option.name} gap={2}>
            <Text type="label">
              {option.name}: <Text type="label" color="secondary">{selection[option.name]}</Text>
            </Text>
            <HStack>
              <SegmentedControl label={option.name} value={selection[option.name] ?? ''} onChange={(v) => select(option.name, v)}>
                {option.values.map((value) => (
                  <SegmentedControlItem
                    key={value}
                    value={value}
                    label={value}
                    icon={swatchOptions.includes(option.name) ? <FinishChip value={value} /> : undefined}
                    isDisabled={!isAvailable(product, option.name, value) && selection[option.name] !== value}
                  />
                ))}
              </SegmentedControl>
            </HStack>
          </VStack>
        ))}

        <VStack gap={3}>
          <Text color="secondary" aria-live="polite">{stockNote}</Text>
          <HStack gap={2} align="end">
            <NumberInput
              label="Quantity"
              value={quantity}
              onChange={(q) => setQuantity(Math.max(1, Math.min(q, maxQuantity || 1)))}
              min={1}
              max={Math.max(maxQuantity, 1)}
              isIntegerOnly
              hasNumberSteppers
              isDisabled={maxQuantity === 0}
              width={110}
            />
            <Button
              label={maxQuantity === 0 ? 'Sold out' : 'Add to bag'}
              variant="primary"
              size="lg"
              width="100%"
              isDisabled={maxQuantity === 0}
              onClick={add}
            />
            <IconButton
              label={isSaved ? 'Remove from wishlist' : 'Save to wishlist'}
              tooltip={isSaved ? 'Saved' : 'Save'}
              size="lg"
              icon={<Icon icon={isSaved ? HeartSolidIcon : HeartIcon} size="sm" />}
              onClick={() => toggleWishlist(product.id)}
            />
          </HStack>
        </VStack>

        <CollapsibleGroup type="multiple" defaultValue={['details']}>
          <Divider />
          <Collapsible value="details" trigger={<Heading level={3} accessibilityLevel={2}>Details</Heading>}>
            <Text>{product.details ?? product.description}</Text>
          </Collapsible>
          {product.care && (
            <>
              <Divider />
              <Collapsible value="care" defaultIsOpen={false} trigger={<Heading level={3} accessibilityLevel={2}>Care</Heading>}>
                <Text>{product.care}</Text>
              </Collapsible>
            </>
          )}
          <Divider />
          <Collapsible value="delivery" defaultIsOpen={false} trigger={<Heading level={3} accessibilityLevel={2}>Delivery &amp; returns</Heading>}>
            <Text>{deliveryAndReturns}</Text>
          </Collapsible>
          <Divider />
        </CollapsibleGroup>
      </VStack>
    </Grid>
  );
}
