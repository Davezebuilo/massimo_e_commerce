'use client';

import {useState} from 'react';
import {VStack} from '@astryxdesign/core/Stack';
import {TextInput} from '@astryxdesign/core/TextInput';
import {Button} from '@astryxdesign/core/Button';
import {Banner} from '@astryxdesign/core/Banner';
import {Link} from '@astryxdesign/core/Link';
import {requestPasswordReset} from '@/lib/api/auth';
import {useActionForm} from './useActionForm';

export function ForgotPasswordForm() {
  const [email, setEmail] = useState('');
  const {isPending, run, fieldError, result, clear} = useActionForm();
  const submit = () => run(() => requestPasswordReset({email}));

  if (result?.ok) {
    return (
      <VStack gap={4}>
        <Banner
          status="success"
          title="Check your inbox"
          description="If an account exists for that email, we’ve sent a link to reset your password. It expires in an hour."
          collapsible={false}
        />
        <Link href="/login">Back to sign in</Link>
      </VStack>
    );
  }
  return (
    <VStack gap={5}>
      <TextInput label="Email" type="email" autoComplete="email" value={email} onChange={(v) => (clear(), setEmail(v))} onEnter={submit} status={fieldError('email')} />
      <Button label="Send reset link" variant="primary" size="lg" width="100%" isLoading={isPending} onClick={submit} />
      <Link href="/login">Back to sign in</Link>
    </VStack>
  );
}
