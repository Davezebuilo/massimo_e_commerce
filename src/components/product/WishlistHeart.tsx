'use client';

import {IconButton} from '@astryxdesign/core/IconButton';
import {Icon} from '@astryxdesign/core/Icon';
import {HeartIcon} from '@heroicons/react/24/outline';
import {HeartIcon as HeartSolidIcon} from '@heroicons/react/24/solid';
import {toggleWishlist, useWishlist} from '@/lib/stores/wishlist';

export function WishlistHeart({productId, name}: {productId: string; name: string}) {
  const isSaved = useWishlist().includes(productId);
  return (
    <IconButton
      label={isSaved ? `Remove ${name} from wishlist` : `Save ${name} to wishlist`}
      variant="ghost"
      size="sm"
      icon={<Icon icon={isSaved ? HeartSolidIcon : HeartIcon} size="sm" color={isSaved ? 'accent' : 'secondary'} />}
      onClick={() => toggleWishlist(productId)}
    />
  );
}
