'use client';

import {useState} from 'react';
import {useRouter} from 'next/navigation';
import {VStack, HStack} from '@astryxdesign/core/Stack';
import {FormLayout} from '@astryxdesign/core/FormLayout';
import {TextInput} from '@astryxdesign/core/TextInput';
import {Button} from '@astryxdesign/core/Button';
import {Banner} from '@astryxdesign/core/Banner';
import {Link} from '@astryxdesign/core/Link';
import {Text} from '@astryxdesign/core/Text';
import type {Customer} from '@/lib/types';
import {updateProfile} from '@/lib/api/auth';
import {useActionForm} from '@/components/auth/useActionForm';

export function ProfileForm({customer}: {customer: Customer}) {
  const router = useRouter();
  const [form, setFormState] = useState({name: customer.name, phone: customer.phone ?? ''});
  const {isPending, run, fieldError, formError, result, clear} = useActionForm();
  const setForm = (next: typeof form) => {
    clear();
    setFormState(next);
  };

  return (
    <VStack gap={6} maxWidth={480}>
      {result?.ok && <Banner status="success" title="Profile saved" collapsible={false} />}
      {formError && <Banner status="error" title={formError} collapsible={false} />}
      <FormLayout defaultOptionality="required">
        <TextInput label="Name" autoComplete="name" value={form.name} onChange={(name) => setForm({...form, name})} status={fieldError('name')} />
        <TextInput label="Phone" isOptional type="tel" autoComplete="tel" value={form.phone} onChange={(phone) => setForm({...form, phone})} status={fieldError('phone')} />
        <TextInput label="Email" value={customer.email} isReadOnly description="Contact us to change the email on your account." onChange={() => {}} />
      </FormLayout>
      <HStack>
        <Button label="Save changes" variant="primary" isLoading={isPending} onClick={() => run(() => updateProfile(form), () => router.refresh())} />
      </HStack>
      <Text color="secondary">
        Want a new password? <Link href="/forgot-password">Send a reset link</Link>
      </Text>
    </VStack>
  );
}
