'use client';

import {useState, useTransition} from 'react';
import {useRouter} from 'next/navigation';
import {VStack, HStack} from '@astryxdesign/core/Stack';
import {Card} from '@astryxdesign/core/Card';
import {Heading} from '@astryxdesign/core/Heading';
import {Text} from '@astryxdesign/core/Text';
import {Button} from '@astryxdesign/core/Button';
import {Banner} from '@astryxdesign/core/Banner';
import {TextInput} from '@astryxdesign/core/TextInput';
import {NumberInput} from '@astryxdesign/core/NumberInput';
import {CheckboxInput} from '@astryxdesign/core/CheckboxInput';
import {Selector} from '@astryxdesign/core/Selector';
import {Table} from '@astryxdesign/core/Table';
import {List, ListItem} from '@astryxdesign/core/List';
import {useToast} from '@astryxdesign/core/Toast';
import {site, type Currency} from '@/config/site';
import type {Customer} from '@/lib/types';
import {shippingRateLabels, type ShippingRates, type StoreSettings} from '@/lib/settings';
import {toMajor, toMinor} from '@/lib/productAdmin';
import {changeTeamRole, inviteTeamMember, saveSettings} from '@/lib/api/adminSettings';

type Props = {settings: StoreSettings; team: Customer[]; currentUserId: string};
const rateKeys = Object.keys(shippingRateLabels) as (keyof ShippingRates)[];

export function SettingsForm({settings, team, currentUserId}: Props) {
  const router = useRouter();
  const showToast = useToast();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  // Edited in major units; converted back to minor units on save.
  const [draft, setDraft] = useState(() => ({
    announcement: settings.announcement,
    currencies: settings.currencies,
    shipping: Object.fromEntries(rateKeys.map((k) => [k, Object.fromEntries(site.currencies.map((c) => [c, toMajor(settings.shipping[k][c])]))])) as Record<keyof ShippingRates, Record<Currency, number>>,
    giftWrapFee: Object.fromEntries(site.currencies.map((c) => [c, toMajor(settings.giftWrapFee[c])])) as Record<Currency, number>,
  }));
  const [invite, setInvite] = useState({name: '', email: '', role: 'staff'});

  const run = (action: () => Promise<{ok: boolean; message?: string}>, done: string) =>
    startTransition(async () => {
      setError(null);
      const r = await action();
      if (!r.ok) return setError(r.message ?? 'Something went wrong.');
      showToast({body: r.message ?? done, uniqueID: 'settings'});
      router.refresh();
    });

  const save = () =>
    run(
      () =>
        saveSettings({
          announcement: draft.announcement,
          currencies: draft.currencies,
          shipping: Object.fromEntries(rateKeys.map((k) => [k, Object.fromEntries(site.currencies.map((c) => [c, toMinor(draft.shipping[k][c])]))])),
          giftWrapFee: Object.fromEntries(site.currencies.map((c) => [c, toMinor(draft.giftWrapFee[c])])),
        }),
      'Settings saved',
    );

  return (
    <VStack gap={6}>
      {error && <Banner status="error" title={error} collapsible={false} />}

      <Card padding={6}>
        <VStack gap={4}>
          <Heading level={2}>Announcement bar</Heading>
          <TextInput label="Message" description="Shown above the header on every page. Leave empty to hide it." value={draft.announcement} onChange={(announcement) => setDraft({...draft, announcement})} />
        </VStack>
      </Card>

      <Card padding={6}>
        <VStack gap={4}>
          <Heading level={2}>Delivery and gift wrapping</Heading>
          <Text color="secondary">Prices in each currency’s main unit. Checkout and the Shipping page use these.</Text>
          <Table
            data={[...rateKeys.map((k) => ({id: k, label: shippingRateLabels[k]})), {id: 'gift', label: 'Gift wrapping'}]}
            idKey="id"
            density="compact"
            columns={[
              {key: 'label', header: 'Rate'},
              ...site.currencies.map((c) => ({
                key: c,
                header: c,
                renderCell: (r: {id: string; label: string}) => (
                  <NumberInput
                    label={`${r.label} in ${c}`}
                    isLabelHidden
                    size="sm"
                    min={0}
                    width={130}
                    value={r.id === 'gift' ? draft.giftWrapFee[c] : draft.shipping[r.id as keyof ShippingRates][c]}
                    onChange={(v: number) =>
                      setDraft((d) =>
                        r.id === 'gift'
                          ? {...d, giftWrapFee: {...d.giftWrapFee, [c]: v}}
                          : {...d, shipping: {...d.shipping, [r.id]: {...d.shipping[r.id as keyof ShippingRates], [c]: v}}},
                      )
                    }
                  />
                ),
              })),
            ]}
          />
        </VStack>
      </Card>

      <Card padding={6}>
        <VStack gap={3}>
          <Heading level={2}>Currencies</Heading>
          <Text color="secondary">Which currencies shoppers can choose. Products still need a price in each.</Text>
          {site.currencies.map((c) => (
            <CheckboxInput
              key={c}
              label={c}
              isDisabled={c === site.defaultCurrency}
              description={c === site.defaultCurrency ? 'Always on' : undefined}
              value={draft.currencies.includes(c)}
              onChange={(on) => setDraft((d) => ({...d, currencies: site.currencies.filter((x) => (x === c ? on : d.currencies.includes(x)))}))}
            />
          ))}
        </VStack>
      </Card>

      <HStack justify="end">
        <Button label="Save settings" variant="primary" isLoading={isPending} onClick={save} />
      </HStack>

      <Card padding={6}>
        <VStack gap={4}>
          <Heading level={2}>Team</Heading>
          <List hasDividers edge="flush">
            {team.map((m) => (
              <ListItem
                key={m.id}
                label={`${m.name}${m.id === currentUserId ? ' (you)' : ''}`}
                description={m.email}
                endContent={
                  m.id === currentUserId ? (
                    <Text color="secondary">Owner</Text>
                  ) : (
                    <Selector
                      label={`Access for ${m.name}`}
                      isLabelHidden
                      size="sm"
                      options={[{value: 'owner', label: 'Owner'}, {value: 'staff', label: 'Staff'}, {value: 'customer', label: 'Remove access'}]}
                      value={m.role}
                      onChange={(role) => role && run(() => changeTeamRole({userId: m.id, role}), 'Access updated')}
                    />
                  )
                }
              />
            ))}
          </List>
          <Heading level={3}>Invite someone</Heading>
          <HStack gap={2} align="end" wrap="wrap">
            <TextInput label="Name" value={invite.name} onChange={(name) => setInvite({...invite, name})} width={200} />
            <TextInput label="Email" type="email" value={invite.email} onChange={(email) => setInvite({...invite, email})} width={260} />
            <Selector label="Access" options={[{value: 'staff', label: 'Staff'}, {value: 'owner', label: 'Owner'}]} value={invite.role} onChange={(role) => setInvite({...invite, role: role ?? 'staff'})} width={140} />
            <Button label="Invite" isLoading={isPending} onClick={() => run(() => inviteTeamMember(invite), 'Invite created')} />
          </HStack>
          <Text type="supporting" color="secondary">Staff manage products and orders. Owners can also refund and change these settings. Invite emails arrive with the backend; until then the link is in the server log.</Text>
        </VStack>
      </Card>
    </VStack>
  );
}
