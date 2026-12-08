import {Suspense} from 'react';
import {VStack} from '@astryxdesign/core/Stack';
import {Heading} from '@astryxdesign/core/Heading';
import {requireCustomer} from '@/lib/session';
import {listAddresses} from '@/lib/api/addresses';
import {AddressBook} from '@/components/account/AddressBook';
import {AccountSkeleton} from '@/components/account/AccountSkeleton';

async function Addresses() {
  const customer = await requireCustomer('/account/addresses');
  const addresses = await listAddresses(customer.id);
  return (
    <VStack gap={6}>
      <Heading level={1} type="display-2">Addresses</Heading>
      <AddressBook addresses={addresses} />
    </VStack>
  );
}

export default function AddressesPage() {
  return (
    <Suspense fallback={<AccountSkeleton />}>
      <Addresses />
    </Suspense>
  );
}
