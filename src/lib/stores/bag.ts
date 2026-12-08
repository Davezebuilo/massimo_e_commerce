'use client';

import {useEffect, useState} from 'react';
import {addLine, removeLine, setLineQuantity, type BagItem, type BagLine} from '@/lib/bag';
import {resolveBag} from '@/lib/api/bag';
import {createPersistedStore} from './persisted';

const store = createPersistedStore<BagLine[]>('massimo.bag', []);

export const useBag = store.use;
export const addToBag = (line: BagLine, max: number) => store.set(addLine(store.get(), line, max));
export const setBagQuantity = (variantId: string, quantity: number, max: number) =>
  store.set(setLineQuantity(store.get(), variantId, quantity, max));
export const removeFromBag = (variantId: string) => store.set(removeLine(store.get(), variantId));

/**
 * Bag lines joined with live product data. Refetches only when the set of variants changes;
 * quantity edits apply instantly from the local lines.
 */
export function useBagItems(): {items: BagItem[]; isLoading: boolean} {
  const lines = useBag();
  const key = lines.map((l) => l.variantId).join(',');
  const [resolved, setResolved] = useState<{key: string; items: BagItem[]} | null>(null);

  useEffect(() => {
    let isCurrent = true;
    resolveBag(store.get()).then((items) => {
      if (isCurrent) setResolved({key, items});
    });
    return () => {
      isCurrent = false;
    };
  }, [key]);

  const byVariant = new Map(resolved?.items.map((i) => [i.variantId, i]));
  const items = lines.flatMap((l) => {
    const item = byVariant.get(l.variantId);
    return item ? [{...item, quantity: l.quantity}] : [];
  });
  return {items, isLoading: resolved?.key !== key && lines.length > 0};
}

export const clearBag = () => store.set([]);
