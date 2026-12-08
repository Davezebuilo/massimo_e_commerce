import {Grid} from '@astryxdesign/core/Grid';
import type {Product} from '@/lib/types';
import {ProductCard} from './ProductCard';

// Two columns on phones, up to four on desktop.
export function ProductGrid({products}: {products: Product[]}) {
  return (
    <Grid columns={{minWidth: 150, max: 4}} columnGap={4} rowGap={8}>
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </Grid>
  );
}
