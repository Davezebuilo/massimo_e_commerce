'use client';

import {AppShell} from '@astryxdesign/core/AppShell';
import {
  TopNav,
  TopNavHeading,
  TopNavItem,
  TopNavMegaMenu,
  TopNavMegaMenuItem,
  TopNavMegaMenuFeaturedCard,
} from '@astryxdesign/core/TopNav';
import {IconButton} from '@astryxdesign/core/IconButton';
import {Icon} from '@astryxdesign/core/Icon';
import {Section} from '@astryxdesign/core/Section';
import {Stack} from '@astryxdesign/core/Stack';
import {Grid} from '@astryxdesign/core/Grid';
import {Text} from '@astryxdesign/core/Text';
import {Link} from '@astryxdesign/core/Link';
import {Divider} from '@astryxdesign/core/Divider';
import {useMediaQuery} from '@astryxdesign/core/hooks';
import {HeartIcon, ShoppingBagIcon, UserIcon} from '@heroicons/react/24/outline';
import {site} from '@/config/site';
import {footerColumns} from '@/config/nav';
import type {Currency} from '@/config/site';
import type {Category, Department} from '@/lib/types';
import {CurrencySelector} from './CurrencySelector';
import {Button} from '@astryxdesign/core/Button';
import {useBag} from '@/lib/stores/bag';
import {BagDrawerProvider, useBagDrawer} from '@/components/bag/BagDrawer';
import {bagCount} from '@/lib/bag';

type Props = {
  categories: Record<Department, Category[]>;
  /** From store settings; an empty string hides the bar. */
  announcement: string;
  currencies: Currency[];
  children: React.ReactNode;
};

const featured: Record<Department, {title: string; description: string; linkLabel: string}> = {
  clothing: {title: 'The Linen Edit', description: 'Washed linen in ivory and black.', linkLabel: 'Shop the edit'},
  jewelry: {title: 'Everyday Gold', description: 'Fine chains and rings to wear daily.', linkLabel: 'Shop gold'},
};

function DepartmentMenu({department, categories}: {department: Department; categories: Category[]}) {
  const base = `/${department}`;
  return (
    <TopNavMegaMenu
      label={department === 'clothing' ? 'Clothing' : 'Jewelry'}
      items={
        <>
          <TopNavMegaMenuItem title="Shop all" href={base} />
          <TopNavMegaMenuItem title="New in" href={`${base}?sort=newest`} />
          {categories.map((c) => (
            <TopNavMegaMenuItem key={c.id} title={c.name} href={`${base}/${c.slug}`} />
          ))}
        </>
      }
      featured={<TopNavMegaMenuFeaturedCard {...featured[department]} linkHref={base} />}
    />
  );
}

function Header({categories}: {categories: Props['categories']}) {
  // Below AppShell's md breakpoint (768px) only the heading and end slots stay in the bar.
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const wordmark = <TopNavHeading heading={site.wordmark} headingHref="/" />;
  return (
    <TopNav
      label="Store navigation"
      heading={isDesktop ? undefined : wordmark}
      startContent={
        <>
          <DepartmentMenu department="clothing" categories={categories.clothing} />
          <DepartmentMenu department="jewelry" categories={categories.jewelry} />
          <TopNavItem label="Collections" href="/collections" />
          <TopNavItem label="About" href="/pages/about" />
        </>
      }
      centerContent={isDesktop ? wordmark : undefined}
      endContent={
        <>
          <IconButton label="Search" tooltip="Search" variant="ghost" href="/search" icon={<Icon icon="search" size="sm" />} />
          <IconButton label="Account" tooltip="Account" variant="ghost" href="/account" icon={<Icon icon={UserIcon} size="sm" />} />
          <IconButton label="Wishlist" tooltip="Wishlist" variant="ghost" href="/wishlist" icon={<Icon icon={HeartIcon} size="sm" />} />
          <BagButton />
        </>
      }
    />
  );
}

function BagButton() {
  const count = bagCount(useBag());
  const {open} = useBagDrawer();
  const icon = <Icon icon={ShoppingBagIcon} size="sm" />;
  return count > 0 ? (
    // Icon-only buttons drop endContent, so the count is the visible label; aria-label gives it meaning.
    <Button
      label={String(count)}
      aria-label={`Bag, ${count} ${count === 1 ? 'item' : 'items'}`}
      variant="ghost"
      icon={icon}
      onClick={open}
    />
  ) : (
    <IconButton label="Bag" tooltip="Bag" variant="ghost" icon={icon} onClick={open} />
  );
}

function AnnouncementBar({announcement}: {announcement: string}) {
  return (
    <Section variant="muted" padding={1.5}>
      <Stack direction="horizontal" justify="center">
        <Text type="supporting">{announcement}</Text>
      </Stack>
    </Section>
  );
}

function Footer({currencies}: {currencies: Currency[]}) {
  return (
    <Section dividers={['top']} paddingBlock={10} paddingInline={6}>
      <Stack gap={8}>
        <Grid columns={{minWidth: 180, repeat: 'fit'}} gap={6}>
          <Stack gap={2}>
            <Text type="large" weight="medium">{site.wordmark}</Text>
            <Text color="secondary">{site.description}</Text>
          </Stack>
          {footerColumns.map((col) => (
            <Stack key={col.title} gap={2}>
              <Text type="label" color="secondary">{col.title.toUpperCase()}</Text>
              {col.links.map((l) => (
                <Link key={l.href} href={l.href} color="primary">{l.label}</Link>
              ))}
            </Stack>
          ))}
        </Grid>
        <Divider />
        <Stack direction="horizontal" justify="between" align="center" wrap="wrap" gap={2}>
          <Text type="supporting" color="secondary">© {site.name}</Text>
          <CurrencySelector currencies={currencies} />
        </Stack>
      </Stack>
    </Section>
  );
}

export function StoreShell({categories, announcement, currencies, children}: Props) {
  return (
    <BagDrawerProvider>
      <AppShell height="auto" variant="surface" banner={announcement ? <AnnouncementBar announcement={announcement} /> : undefined} topNav={<Header categories={categories} />}>
        {children}
        <Footer currencies={currencies} />
      </AppShell>
    </BagDrawerProvider>
  );
}
