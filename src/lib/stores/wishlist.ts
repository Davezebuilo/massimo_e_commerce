'use client';

import {createPersistedStore} from './persisted';

const store = createPersistedStore<string[]>('massimo.wishlist', []);

/** Product ids the guest has saved. */
export const useWishlist = store.use;
export function toggleWishlist(productId: string) {
  const ids = store.get();
  store.set(ids.includes(productId) ? ids.filter((id) => id !== productId) : [...ids, productId]);
}
