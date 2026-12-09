import {VStack, HStack} from '@astryxdesign/core/Stack';
import {Text} from '@astryxdesign/core/Text';
import {Link} from '@astryxdesign/core/Link';
import {ClickableCard} from '@astryxdesign/core/ClickableCard';
import {Overlay} from '@astryxdesign/core/Overlay';
import {Token} from '@astryxdesign/core/Token';
import type {Product} from '@/lib/types';
import {stockStatus} from '@/lib/product';
import {swatchOptions} from '@/config/swatches';
import {ProductImage} from './ProductImage';
import {Price} from './Price';
import {FinishChip} from './FinishChip';
import {WishlistHeart} from './WishlistHeart';

// Sold out is shown on the image instead; low stock stays as quiet text under the price.
const stockLabel = {in_stock: null, low_stock: 'Low stock', sold_out: null} as const;

export function ProductCard({product}: {product: Product}) {
  const image = product.images[0];
  const stock = stockStatus(product);
  const status = stockLabel[stock];
  const href = `/products/${product.slug}`;
  // Finishes for jewelry, colours for clothing: shown as chips, the signature detail.
  const chipValues = product.options.find((o) => swatchOptions.includes(o.name))?.values ?? [];
  return (
    <VStack gap={3}>
      <ClickableCard href={href} label={product.name} variant="transparent" padding={0}>
        {image &&
          (stock === 'sold_out' ? (
            <Overlay scrim={false} position="top" align="start" content={<Token label="Sold out" color="sold-out" size="sm" />}>
              <ProductImage src={image.url} alt={image.alt} sizes="(min-width: 1024px) 25vw, 50vw" />
            </Overlay>
          ) : (
            <ProductImage src={image.url} alt={image.alt} sizes="(min-width: 1024px) 25vw, 50vw" />
          ))}
      </ClickableCard>
      <HStack justify="between" align="start" gap={2}>
        <VStack gap={1}>
          <Link href={href} color="primary">{product.name}</Link>
          <Price product={product} />
          {chipValues.length > 0 && (
            <HStack gap={1.5} align="center" aria-label={chipValues.join(', ')} role="img">
              {chipValues.map((v) => (
                <FinishChip key={v} value={v} />
              ))}
            </HStack>
          )}
          {status && <Text type="supporting" color="secondary">{status}</Text>}
        </VStack>
        <WishlistHeart productId={product.id} name={product.name} />
      </HStack>
    </VStack>
  );
}
