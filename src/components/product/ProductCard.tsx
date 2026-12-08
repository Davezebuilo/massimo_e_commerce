import {VStack} from '@astryxdesign/core/Stack';
import {Text} from '@astryxdesign/core/Text';
import {ClickableCard} from '@astryxdesign/core/ClickableCard';
import type {Product} from '@/lib/types';
import {finishes, stockStatus} from '@/lib/product';
import {ProductImage} from './ProductImage';
import {Price} from './Price';

const stockLabel = {in_stock: null, low_stock: 'Low stock', sold_out: 'Sold out'} as const;

export function ProductCard({product}: {product: Product}) {
  const image = product.images[0];
  const status = stockLabel[stockStatus(product)];
  const productFinishes = finishes(product);
  return (
    <ClickableCard href={`/products/${product.slug}`} label={product.name} variant="transparent" padding={0}>
      <VStack gap={2}>
        {image && (
          <ProductImage src={image.url} alt={image.alt} sizes="(min-width: 1024px) 25vw, 50vw" />
        )}
        <VStack gap={0.5}>
          <Text weight="medium">{product.name}</Text>
          {productFinishes.length > 0 && (
            <Text type="supporting" color="secondary">{productFinishes.join(' · ')}</Text>
          )}
          <Price product={product} />
          {status && <Text type="supporting" color="secondary">{status}</Text>}
        </VStack>
      </VStack>
    </ClickableCard>
  );
}
