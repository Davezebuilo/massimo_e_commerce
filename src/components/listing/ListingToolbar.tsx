'use client';

import {useState, useTransition} from 'react';
import {usePathname, useRouter} from 'next/navigation';
import {HStack, VStack} from '@astryxdesign/core/Stack';
import {Button} from '@astryxdesign/core/Button';
import {Text} from '@astryxdesign/core/Text';
import {Selector} from '@astryxdesign/core/Selector';
import {Switch} from '@astryxdesign/core/Switch';
import {CheckboxList, CheckboxListItem} from '@astryxdesign/core/CheckboxList';
import {Drawer, DrawerHeader} from '@astryxdesign/core/Drawer';
import {Layout, LayoutContent, LayoutFooter} from '@astryxdesign/core/Layout';
import {Divider} from '@astryxdesign/core/Divider';
import type {Facets, SortOption} from '@/lib/types';

const sortLabels: Record<SortOption, string> = {
  featured: 'Featured',
  newest: 'Newest',
  'price-asc': 'Price: low to high',
  'price-desc': 'Price: high to low',
};

type Filters = {options: Record<string, string[]>; inStockOnly: boolean; sort: SortOption};
type Props = {
  facets: Facets;
  filters: Filters;
  resultCount: number;
  /** Params the toolbar doesn't own but must keep, e.g. the search query. */
  preserved?: Record<string, string>;
};

function toQuery({options, inStockOnly, sort}: Filters, preserved: Record<string, string> = {}): string {
  const params = new URLSearchParams(preserved);
  for (const [name, values] of Object.entries(options)) values.forEach((v) => params.append(name.toLowerCase(), v));
  if (inStockOnly) params.set('instock', '1');
  if (sort !== 'featured') params.set('sort', sort);
  const query = params.toString();
  return query ? `?${query}` : '';
}

export function ListingToolbar({facets, filters, resultCount, preserved}: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  // The URL is the filter state, so results are shareable and the server renders them.
  const apply = (next: Filters) =>
    startTransition(() => router.replace(`${pathname}${toQuery(next, preserved)}`, {scroll: false}));

  const activeCount = Object.values(filters.options).flat().length + (filters.inStockOnly ? 1 : 0);
  const facetNames = Object.keys(facets);

  return (
    <HStack justify="between" align="center" wrap="wrap" gap={3}>
      <Text color="secondary" aria-live="polite">
        {isPending ? 'Updating…' : `${resultCount} ${resultCount === 1 ? 'piece' : 'pieces'}`}
      </Text>
      <HStack gap={2} align="center">
        <Button
          label={activeCount ? `Filters (${activeCount})` : 'Filters'}
          size="sm"
          onClick={() => setIsOpen(true)}
        />
        <Selector
          label="Sort by"
          isLabelHidden
          size="sm"
          variant="secondary"
          options={Object.entries(sortLabels).map(([value, label]) => ({value, label}))}
          value={filters.sort}
          onChange={(value) => apply({...filters, sort: (value as SortOption) ?? 'featured'})}
        />
      </HStack>

      <Drawer isOpen={isOpen} onOpenChange={setIsOpen} label="Filters" side="end" width={380}>
        <Layout
          header={<DrawerHeader title="Filters" onOpenChange={setIsOpen} />}
          content={
            <LayoutContent>
              <VStack gap={6}>
                {facetNames.map((name) => (
                  <CheckboxList
                    key={name}
                    label={name}
                    density="compact"
                    value={filters.options[name] ?? []}
                    onChange={(values) => apply({...filters, options: {...filters.options, [name]: values}})}>
                    {facets[name].map((v) => (
                      <CheckboxListItem key={v} value={v} label={v} />
                    ))}
                  </CheckboxList>
                ))}
                {facetNames.length > 0 && <Divider />}
                <Switch
                  label="In stock only"
                  value={filters.inStockOnly}
                  onChange={(checked) => apply({...filters, inStockOnly: checked})}
                />
              </VStack>
            </LayoutContent>
          }
          footer={
            <LayoutFooter hasDivider>
              <HStack justify="between" align="center">
                <Button
                  label="Clear all"
                  variant="ghost"
                  isDisabled={activeCount === 0}
                  onClick={() => apply({options: {}, inStockOnly: false, sort: filters.sort})}
                />
                <Button label={`Show ${resultCount}`} variant="primary" onClick={() => setIsOpen(false)} />
              </HStack>
            </LayoutFooter>
          }
        />
      </Drawer>
    </HStack>
  );
}
