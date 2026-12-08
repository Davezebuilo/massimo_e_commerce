'use client';

import {useState} from 'react';
import {useRouter} from 'next/navigation';
import {VStack} from '@astryxdesign/core/Stack';
import {FormLayout} from '@astryxdesign/core/FormLayout';
import {TextInput} from '@astryxdesign/core/TextInput';
import {Button} from '@astryxdesign/core/Button';
import {Banner} from '@astryxdesign/core/Banner';
import {trackOrder} from '@/lib/api/auth';
import {useActionForm} from '@/components/auth/useActionForm';

export function TrackOrderForm() {
  const router = useRouter();
  const [form, setFormState] = useState({number: '', email: ''});
  const {isPending, run, fieldError, formError, clear} = useActionForm();
  const setForm = (next: typeof form) => {
    clear();
    setFormState(next);
  };
  const submit = () => run(() => trackOrder(form), (r) => r.ok && r.orderId && router.push(`/orders/${r.orderId}`));

  return (
    <VStack gap={5}>
      {formError && <Banner status="error" title={formError} collapsible={false} />}
      <FormLayout defaultOptionality="required">
        <TextInput label="Order number" placeholder="MSM-10001" value={form.number} onChange={(number) => setForm({...form, number})} status={fieldError('number')} />
        <TextInput label="Email used at checkout" type="email" autoComplete="email" value={form.email} onChange={(email) => setForm({...form, email})} onEnter={submit} status={fieldError('email')} />
      </FormLayout>
      <Button label="Track order" variant="primary" size="lg" width="100%" isLoading={isPending} onClick={submit} />
    </VStack>
  );
}
