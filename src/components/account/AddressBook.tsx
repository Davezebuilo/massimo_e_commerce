'use client';

import {useState} from 'react';
import {useRouter} from 'next/navigation';
import {VStack, HStack} from '@astryxdesign/core/Stack';
import {List, ListItem} from '@astryxdesign/core/List';
import {Button} from '@astryxdesign/core/Button';
import {Text} from '@astryxdesign/core/Text';
import {Heading} from '@astryxdesign/core/Heading';
import {Banner} from '@astryxdesign/core/Banner';
import {EmptyState} from '@astryxdesign/core/EmptyState';
import {FormLayout} from '@astryxdesign/core/FormLayout';
import {TextInput} from '@astryxdesign/core/TextInput';
import {Selector} from '@astryxdesign/core/Selector';
import {countries, nigerianStates} from '@/config/regions';
import type {SavedAddress} from '@/lib/types';
import {addAddress, removeAddress, setDefaultAddress} from '@/lib/api/auth';
import {useActionForm} from '@/components/auth/useActionForm';

const empty = {fullName: '', line1: '', line2: '', city: '', state: '', postcode: '', country: 'NG'};

export function AddressBook({addresses}: {addresses: SavedAddress[]}) {
  const router = useRouter();
  const [isAdding, setIsAdding] = useState(addresses.length === 0);
  const [form, setFormState] = useState(empty);
  const {isPending, run, fieldError, formError, clear} = useActionForm();
  const setForm = (next: typeof form) => {
    clear();
    setFormState(next);
  };
  const isNigeria = form.country === 'NG';
  const countryName = (code: string) => countries.find((c) => c.code === code)?.name ?? code;

  const save = () =>
    run(
      () => addAddress({...form, line2: form.line2 || undefined, state: form.state || undefined, postcode: form.postcode || undefined}),
      () => {
        setForm(empty);
        setIsAdding(false);
        router.refresh();
      },
    );
  const act = (action: () => Promise<unknown>) => run(async () => {
    await action();
    router.refresh();
    return {ok: true};
  });

  return (
    <VStack gap={8}>
      {addresses.length > 0 ? (
        <List hasDividers edge="flush">
          {addresses.map((a) => (
            <ListItem
              key={a.id}
              align="start"
              label={a.isDefault ? `${a.fullName} · Default` : a.fullName}
              description={[a.line1, a.line2, [a.city, a.state, a.postcode].filter(Boolean).join(', '), countryName(a.country)].filter(Boolean).join(' · ')}
              endContent={
                <HStack gap={1}>
                  {!a.isDefault && <Button label="Make default" size="sm" variant="ghost" onClick={() => act(() => setDefaultAddress(a.id))} />}
                  <Button label="Remove" size="sm" variant="ghost" onClick={() => act(() => removeAddress(a.id))} />
                </HStack>
              }
            />
          ))}
        </List>
      ) : (
        !isAdding && <EmptyState title="No saved addresses" description="Save one to check out faster." />
      )}

      {isAdding ? (
        <VStack gap={4}>
          <Heading level={2}>New address</Heading>
          {formError && <Banner status="error" title={formError} collapsible={false} />}
          <FormLayout defaultOptionality="required">
            <Selector label="Country" hasSearch options={countries.map((c) => ({value: c.code, label: c.name}))} value={form.country} onChange={(country) => setForm({...form, country: country ?? 'NG', state: ''})} />
            <TextInput label="Full name" autoComplete="name" value={form.fullName} onChange={(fullName) => setForm({...form, fullName})} status={fieldError('fullName')} />
            <TextInput label="Street address" autoComplete="address-line1" value={form.line1} onChange={(line1) => setForm({...form, line1})} status={fieldError('line1')} />
            <TextInput label="Apartment, suite or landmark" isOptional autoComplete="address-line2" value={form.line2} onChange={(line2) => setForm({...form, line2})} />
            <TextInput label="City" autoComplete="address-level2" value={form.city} onChange={(city) => setForm({...form, city})} status={fieldError('city')} />
            {isNigeria ? (
              <Selector label="State" hasSearch placeholder="Choose a state" options={[...nigerianStates]} value={form.state || undefined} onChange={(state) => setForm({...form, state: state ?? ''})} status={fieldError('state')} />
            ) : (
              <TextInput label="State, province or region" isOptional autoComplete="address-level1" value={form.state} onChange={(state) => setForm({...form, state})} />
            )}
            <TextInput label="Postcode" isOptional={isNigeria} autoComplete="postal-code" value={form.postcode} onChange={(postcode) => setForm({...form, postcode})} status={fieldError('postcode')} />
          </FormLayout>
          <HStack gap={2}>
            <Button label="Save address" variant="primary" isLoading={isPending} onClick={save} />
            {addresses.length > 0 && <Button label="Cancel" variant="ghost" onClick={() => setIsAdding(false)} />}
          </HStack>
        </VStack>
      ) : (
        <HStack>
          <Button label="Add an address" onClick={() => setIsAdding(true)} />
        </HStack>
      )}
      <Text type="supporting" color="secondary">Saved addresses will be offered at checkout once accounts connect to the backend.</Text>
    </VStack>
  );
}
