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
import {Stack, VStack} from '@astryxdesign/core/Stack';
import {Grid} from '@astryxdesign/core/Grid';
import {Text} from '@astryxdesign/core/Text';
import {Link} from '@astryxdesign/core/Link';
import {Divider} from '@astryxdesign/core/Divider';
import {HeartIcon, ShoppingBagIcon, UserIcon} from '@heroicons/react/24/outline';
import {HeartIcon as HeartSolidIcon} from '@heroicons/react/24/solid';
import {useState, useSyncExternalStore} from 'react';
import {useWishlist} from '@/lib/stores/wishlist';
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
  // Name on the left, section links centred, icons on the right. On phones TopNav moves the
  // centred links into its menu drawer and keeps the name and icons in the bar.
  return (
    <TopNav
      label="Store navigation"
      heading={<TopNavHeading heading={site.wordmark} headingHref="/" />}
      centerContent={
        <>
          <DepartmentMenu department="clothing" categories={categories.clothing} />
          <DepartmentMenu department="jewelry" categories={categories.jewelry} />
          <TopNavItem label="Collections" href="/collections" />
          <TopNavItem label="About" href="/pages/about" />
        </>
      }
      endContent={
        <>
          <IconButton className="massimo-nav-icon massimo-nav-search" label="Search" tooltip="Search" variant="ghost" href="/search" icon={<Icon icon="search" size="sm" />} />
          <IconButton className="massimo-nav-icon massimo-nav-account" label="Account" tooltip="Account" variant="ghost" href="/account" icon={<Icon icon={UserIcon} size="sm" />} />
          <WishlistButton />
          <BagButton />
        </>
      }
    />
  );
}

const useIsClient = () => useSyncExternalStore(() => () => {}, () => true, () => false);

/**
 * Counts how many times `value` has gone up since the page was ready, so an icon can pop when
 * something is added. Ignores the jump from the server's empty bag to the saved one on load.
 */
function useIncreaseCount(value: number) {
  const isClient = useIsClient();
  const [seen, setSeen] = useState({value, isClient});
  const [increases, setIncreases] = useState(0);
  if (seen.value !== value || seen.isClient !== isClient) {
    if (seen.isClient && value > seen.value) setIncreases(increases + 1);
    setSeen({value, isClient});
  }
  return increases;
}

/** The nav icon, remounted on each increase so the pop animation plays again. */
function NavIcon({icon, increases}: {icon: React.ComponentProps<typeof Icon>['icon']; increases: number}) {
  return <Icon key={increases} icon={icon} size="sm" className={increases > 0 ? 'massimo-nav-pop' : undefined} />;
}

function WishlistButton() {
  const count = useWishlist().length;
  const increases = useIncreaseCount(count);
  return (
    <IconButton
      className={`massimo-nav-icon massimo-nav-wishlist${count > 0 ? ' is-saved' : ''}`}
      label={count > 0 ? `Wishlist, ${count} saved` : 'Wishlist'}
      tooltip="Wishlist"
      variant="ghost"
      href="/wishlist"
      icon={<NavIcon icon={count > 0 ? HeartSolidIcon : HeartIcon} increases={increases} />}
    />
  );
}

function BagButton() {
  const count = bagCount(useBag());
  const {open} = useBagDrawer();
  const icon = <NavIcon icon={ShoppingBagIcon} increases={useIncreaseCount(count)} />;
  return count > 0 ? (
    // Icon-only buttons drop endContent, so the count is the visible label; aria-label gives it meaning.
    <Button
      className="massimo-nav-icon massimo-nav-bag"
      label={String(count)}
      aria-label={`Bag, ${count} ${count === 1 ? 'item' : 'items'}`}
      variant="ghost"
      icon={icon}
      onClick={open}
    />
  ) : (
    <IconButton className="massimo-nav-icon massimo-nav-bag" label="Bag" tooltip="Bag" variant="ghost" icon={icon} onClick={open} />
  );
}

function AnnouncementBar({announcement}: {announcement: string}) {
  return (
    <Section variant="ink" padding={2}>
      <Stack direction="horizontal" justify="center">
        <Text type="supporting" color="inherit">{announcement}</Text>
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
              <Text type="supporting" color="secondary">{col.title}</Text>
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
        {/* One child, so the shell's content area measures the page and footer together. */}
        <VStack>
          {children}
          <Footer currencies={currencies} />
        </VStack>
      </AppShell>
    </BagDrawerProvider>
  );
}
