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
import {FormLayout} from '@astryxdesign/core/FormLayout';
import {useToast} from '@astryxdesign/core/Toast';
import type {Order, OrderStatus} from '@/lib/types';
import {nextStatuses} from '@/lib/admin';
import {statusLabels} from '@/lib/account';
import {setTracking, updateOrderStatus} from '@/lib/api/adminOrders';

const actionLabel: Record<OrderStatus, string> = {
  pending_payment: 'Mark awaiting payment',
  paid: 'Mark as paid',
  processing: 'Start preparing',
  shipped: 'Mark as shipped',
  delivered: 'Mark as delivered',
  cancelled: 'Cancel order',
  refunded: 'Mark as refunded',
};

export function OrderActions({order, role}: {order: Order; role: 'staff' | 'owner'}) {
  const router = useRouter();
  const showToast = useToast();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [tracking, setTrackingForm] = useState({carrier: order.tracking?.carrier ?? '', number: order.tracking?.number ?? '', url: order.tracking?.url ?? ''});

  const run = (action: () => Promise<{ok: boolean; message?: string}>, done: string) =>
    startTransition(async () => {
      setError(null);
      const r = await action();
      if (!r.ok) return setError(r.message ?? 'Something went wrong.');
      showToast({body: done, uniqueID: 'order-updated'});
      setNote('');
      router.refresh();
    });

  const next = nextStatuses(order.status, role);
  const destructive = (s: OrderStatus) => s === 'cancelled' || s === 'refunded';

  return (
    <VStack gap={4}>
      {error && <Banner status="error" title={error} collapsible={false} />}
      <Card padding={5}>
        <VStack gap={4}>
          <Heading level={2}>Update status</Heading>
          <Text color="secondary">Now: {statusLabels[order.status]}. Each change appears on the customer’s tracking page.</Text>
          {next.length ? (
            <>
              <TextInput label="Note" isOptional description="Saved with the change, for the team." value={note} onChange={setNote} />
              <HStack gap={2} wrap="wrap">
                {next.map((s) => (
                  <Button
                    key={s}
                    label={actionLabel[s]}
                    variant={destructive(s) ? 'destructive' : 'primary'}
                    isDisabled={isPending}
                    onClick={() => run(() => updateOrderStatus({orderId: order.id, status: s, note: note || undefined}), `Order ${order.number}: ${statusLabels[s]}`)}
                  />
                ))}
              </HStack>
            </>
          ) : (
            <Text color="secondary">This order is closed.</Text>
          )}
        </VStack>
      </Card>
      <Card padding={5}>
        <VStack gap={4}>
          <Heading level={2}>Tracking</Heading>
          <FormLayout defaultOptionality="required">
            <TextInput label="Courier" placeholder="GIG Logistics, DHL…" value={tracking.carrier} onChange={(carrier) => setTrackingForm({...tracking, carrier})} />
            <TextInput label="Tracking number" value={tracking.number} onChange={(number) => setTrackingForm({...tracking, number})} />
            <TextInput label="Tracking link" isOptional placeholder="https://…" value={tracking.url} onChange={(url) => setTrackingForm({...tracking, url})} />
          </FormLayout>
          <HStack>
            <Button label="Save tracking" isLoading={isPending} onClick={() => run(() => setTracking({orderId: order.id, ...tracking}), 'Tracking saved')} />
          </HStack>
        </VStack>
      </Card>
    </VStack>
  );
}
