'use client';

import {usePathname, useRouter} from 'next/navigation';
import {useTransition} from 'react';
import {AppShell} from '@astryxdesign/core/AppShell';
import {SideNav, SideNavHeading, SideNavItem, SideNavSection} from '@astryxdesign/core/SideNav';
import {VStack} from '@astryxdesign/core/Stack';
import {Text} from '@astryxdesign/core/Text';
import {Button} from '@astryxdesign/core/Button';
import {
  HomeIcon,
  CubeIcon,
  ArchiveBoxIcon,
  RectangleStackIcon,
  UsersIcon,
  ShoppingBagIcon,
  ArrowTopRightOnSquareIcon,
  Cog6ToothIcon,
} from '@heroicons/react/24/outline';
import {signOut} from '@/lib/api/auth';
import {site} from '@/config/site';

type Props = {name: string; role: 'staff' | 'owner'; children: React.ReactNode};

const items = [
  {href: '/admin', label: 'Overview', icon: HomeIcon},
  {href: '/admin/products', label: 'Products', icon: CubeIcon},
  {href: '/admin/inventory', label: 'Inventory', icon: ArchiveBoxIcon},
  {href: '/admin/categories', label: 'Categories', icon: RectangleStackIcon},
  {href: '/admin/orders', label: 'Orders', icon: ShoppingBagIcon},
  {href: '/admin/customers', label: 'Customers', icon: UsersIcon},
];

export function AdminShell({name, role, children}: Props) {
  const pathname = usePathname();
  const router = useRouter();
  const [isSigningOut, startSignOut] = useTransition();
  const isSelected = (href: string) =>
    href === '/admin' ? pathname === href : pathname.startsWith(href) || (href === '/admin/categories' && pathname.startsWith('/admin/collections'));

  return (
    <AppShell
      variant="section"
      sideNav={
        <SideNav
          header={<SideNavHeading heading={site.wordmark} subheading="Admin" headingHref="/admin" />}
          footer={
            <VStack gap={2} padding={2}>
              <Text type="supporting" color="secondary">
                {name} · {role === 'owner' ? 'Owner' : 'Staff'}
              </Text>
              <Button
                label="Sign out"
                size="sm"
                variant="ghost"
                isLoading={isSigningOut}
                onClick={() =>
                  startSignOut(async () => {
                    await signOut();
                    router.replace('/login');
                  })
                }
              />
            </VStack>
          }>
          <SideNavSection title="Store" isHeaderHidden>
            {items.map((i) => (
              <SideNavItem key={i.href} label={i.label} href={i.href} icon={i.icon} isSelected={isSelected(i.href)} />
            ))}
            {role === 'owner' && <SideNavItem label="Settings" href="/admin/settings" icon={Cog6ToothIcon} isSelected={isSelected('/admin/settings')} />}
          </SideNavSection>
          <SideNavSection title="Shortcuts">
            <SideNavItem label="View store" href="/" icon={ArrowTopRightOnSquareIcon} />
          </SideNavSection>
        </SideNav>
      }>
      {children}
    </AppShell>
  );
}
