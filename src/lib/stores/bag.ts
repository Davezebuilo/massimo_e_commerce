'use client';

import {addLine, type BagLine} from '@/lib/bag';
import {createPersistedStore} from './persisted';

const store = createPersistedStore<BagLine[]>('massimo.bag', []);

export const useBag = store.use;
export const addToBag = (line: BagLine, max: number) => store.set(addLine(store.get(), line, max));
