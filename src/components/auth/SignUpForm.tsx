'use client';

import {useState} from 'react';
import {useRouter, useSearchParams} from 'next/navigation';
import {VStack} from '@astryxdesign/core/Stack';
import {TextInput} from '@astryxdesign/core/TextInput';
import {Button} from '@astryxdesign/core/Button';
import {Banner} from '@astryxdesign/core/Banner';
import {Link} from '@astryxdesign/core/Link';
import {Text} from '@astryxdesign/core/Text';
import {FormLayout} from '@astryxdesign/core/FormLayout';
import {signUp} from '@/lib/api/auth';
import {PASSWORD_MIN, safeNext} from '@/lib/account';
import {useActionForm} from './useActionForm';

export function SignUpForm() {
  const router = useRouter();
  const next = safeNext(useSearchParams().get('next'));
  const [form, setFormState] = useState({name: '', email: '', password: ''});
  const {isPending, run, fieldError, formError, result, clear} = useActionForm();
  const setForm = (next: typeof form) => {
    clear();
    setFormState(next);
  };
  const submit = () => run(() => signUp(form), () => router.replace(next));
  const emailTaken = result && !result.ok && result.fields?.email === 'Already registered.';

  return (
    <VStack gap={5}>
      {(formError || emailTaken) && (
        <Banner
          status="error"
          title={emailTaken ? 'An account with this email already exists.' : (formError ?? '')}
          endContent={emailTaken ? <Button label="Sign in" size="sm" href="/login" /> : undefined}
          collapsible={false}
        />
      )}
      <FormLayout defaultOptionality="required">
        <TextInput label="Name" autoComplete="name" value={form.name} onChange={(name) => setForm({...form, name})} status={fieldError('name')} />
        <TextInput label="Email" type="email" autoComplete="email" value={form.email} onChange={(email) => setForm({...form, email})} status={emailTaken ? undefined : fieldError('email')} />
        <TextInput
          label="Password"
          type="password"
          autoComplete="new-password"
          description={`At least ${PASSWORD_MIN} characters.`}
          value={form.password}
          onChange={(password) => setForm({...form, password})}
          onEnter={submit}
          status={fieldError('password')}
        />
      </FormLayout>
      <Button label="Create account" variant="primary" size="lg" width="100%" isLoading={isPending} onClick={submit} />
      <Text color="secondary">
        Already have an account? <Link href="/login">Sign in</Link>
      </Text>
    </VStack>
  );
}
