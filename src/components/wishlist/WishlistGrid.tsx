'use client';

import {useEffect, useState} from 'react';
import {Grid} from '@astryxdesign/core/Grid';
import {VStack, HStack} from '@astryxdesign/core/Stack';
import {Button} from '@astryxdesign/core/Button';
import {Skeleton} from '@astryxdesign/core/Skeleton';
import {EmptyState} from '@astryxdesign/core/EmptyState';
import type {Product} from '@/lib/types';
import {getProductsByIds} from '@/lib/api/bag';
import {toggleWishlist, useWishlist} from '@/lib/stores/wishlist';
import {addToBag} from '@/lib/stores/bag';
import {useBagDrawer} from '@/components/bag/BagDrawer';
import {ProductCard} from '@/components/product/ProductCard';

function WishlistActions({product}: {product: Product}) {
  const {open} = useBagDrawer();
  const only = product.variants.length === 1 ? product.variants[0] : undefined;
  return (
    <HStack gap={2} wrap="wrap">
      {only && only.stock > 0 ? (
        <Button
          label="Add to bag"
          size="sm"
          variant="primary"
          onClick={() => {
            addToBag({productId: product.id, variantId: only.id, quantity: 1}, only.stock);
            open();
          }}
        />
      ) : (
        <Button label="Choose options" size="sm" href={`/products/${product.slug}`} />
      )}
      <Button label="Remove" size="sm" variant="ghost" onClick={() => toggleWishlist(product.id)} />
    </HStack>
  );
}

export function WishlistGrid() {
  const ids = useWishlist();
  const key = ids.join(',');
  const [resolved, setResolved] = useState<{key: string; products: Product[]} | null>(null);

  useEffect(() => {
    let isCurrent = true;
    getProductsByIds(key ? key.split(',') : []).then((products) => {
      if (isCurrent) setResolved({key, products});
    });
    return () => {
      isCurrent = false;
    };
  }, [key]);

  // Keep the order and membership of the live list; removed items disappear instantly.
  const products = ids.flatMap((id) => resolved?.products.find((p) => p.id === id) ?? []);

  if (resolved?.key !== key && products.length === 0 && ids.length > 0) {
    return (
      <Grid columns={{minWidth: 150, max: 4}} columnGap={4} rowGap={8}>
        {ids.map((id, i) => (
          <Skeleton key={id} height={320} radius="none" index={i} />
        ))}
      </Grid>
    );
  }

  if (products.length === 0) {
    return (
      <EmptyState
        title="Nothing saved yet"
        description="Tap the heart on a piece to keep it here."
        actions={
          <HStack gap={2}>
            <Button label="Shop clothing" href="/clothing" />
            <Button label="Shop jewelry" href="/jewelry" />
          </HStack>
        }
      />
    );
  }

  return (
    <Grid columns={{minWidth: 150, max: 4}} columnGap={4} rowGap={8}>
      {products.map((p) => (
        <VStack key={p.id} gap={3}>
          <ProductCard product={p} />
          <WishlistActions product={p} />
        </VStack>
      ))}
    </Grid>
  );
}
