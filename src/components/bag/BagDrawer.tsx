'use client';

import {createContext, useContext, useMemo, useState} from 'react';
import {Drawer, DrawerHeader} from '@astryxdesign/core/Drawer';
import {Layout, LayoutContent} from '@astryxdesign/core/Layout';
import {bagCount} from '@/lib/bag';
import {useBag} from '@/lib/stores/bag';
import {BagContents} from './BagContents';

const BagDrawerContext = createContext<{open: () => void}>({open: () => {}});

/** Opens the bag drawer from anywhere in the store (header icon, Add to bag). */
export const useBagDrawer = () => useContext(BagDrawerContext);

export function BagDrawerProvider({children}: {children: React.ReactNode}) {
  const [isOpen, setIsOpen] = useState(false);
  const count = bagCount(useBag());
  const value = useMemo(() => ({open: () => setIsOpen(true)}), []);
  const close = () => setIsOpen(false);

  return (
    <BagDrawerContext.Provider value={value}>
      {children}
      <Drawer isOpen={isOpen} onOpenChange={setIsOpen} label="Your bag" width={440} experimental={{isFullWidthOnMobile: true}}>
        <Layout
          header={<DrawerHeader title={count ? `Your bag (${count})` : 'Your bag'} onOpenChange={setIsOpen} hasDivider />}
          content={
            <LayoutContent>
              <BagContents onNavigate={close} />
            </LayoutContent>
          }
        />
      </Drawer>
    </BagDrawerContext.Provider>
  );
}
