'use client';

import {usePathname, useRouter} from 'next/navigation';
import {useTransition} from 'react';
import {HStack} from '@astryxdesign/core/Stack';
import {Button} from '@astryxdesign/core/Button';
import {signOut} from '@/lib/api/auth';

const links = [
  {href: '/account', label: 'Overview'},
  {href: '/account/orders', label: 'Orders'},
  {href: '/account/addresses', label: 'Addresses'},
  {href: '/account/profile', label: 'Profile'},
];

export function AccountNav() {
  const pathname = usePathname();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const isActive = (href: string) => (href === '/account' ? pathname === href : pathname.startsWith(href));

  return (
    <HStack justify="between" align="center" wrap="wrap" gap={3}>
      <HStack gap={2} wrap="wrap">
        {links.map((l) => (
          <Button key={l.href} label={l.label} size="sm" href={l.href} variant={isActive(l.href) ? 'primary' : 'secondary'} />
        ))}
      </HStack>
      <Button
        label="Sign out"
        size="sm"
        variant="ghost"
        isLoading={isPending}
        onClick={() =>
          startTransition(async () => {
            await signOut();
            router.replace('/');
            router.refresh();
          })
        }
      />
    </HStack>
  );
}
