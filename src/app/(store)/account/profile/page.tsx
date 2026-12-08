import {Suspense} from 'react';
import {VStack} from '@astryxdesign/core/Stack';
import {Heading} from '@astryxdesign/core/Heading';
import {requireCustomer} from '@/lib/session';
import {ProfileForm} from '@/components/account/ProfileForm';
import {AccountSkeleton} from '@/components/account/AccountSkeleton';

async function Profile() {
  const customer = await requireCustomer('/account/profile');
  return (
    <VStack gap={6}>
      <Heading level={1} type="display-2">Profile</Heading>
      <ProfileForm customer={customer} />
    </VStack>
  );
}

export default function ProfilePage() {
  return (
    <Suspense fallback={<AccountSkeleton />}>
      <Profile />
    </Suspense>
  );
}
