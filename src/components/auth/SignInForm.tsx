'use client';

import {useState} from 'react';
import {useRouter, useSearchParams} from 'next/navigation';
import {VStack, HStack} from '@astryxdesign/core/Stack';
import {TextInput} from '@astryxdesign/core/TextInput';
import {Button} from '@astryxdesign/core/Button';
import {Banner} from '@astryxdesign/core/Banner';
import {Link} from '@astryxdesign/core/Link';
import {Text} from '@astryxdesign/core/Text';
import {FormLayout} from '@astryxdesign/core/FormLayout';
import {signIn} from '@/lib/api/auth';
import {safeNext} from '@/lib/account';
import {useActionForm} from './useActionForm';

export function SignInForm() {
  const router = useRouter();
  const next = safeNext(useSearchParams().get('next'));
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const {isPending, run, fieldError, formError, clear} = useActionForm();
  const submit = () => run(() => signIn({email, password}), () => router.replace(next));

  return (
    <VStack gap={5}>
      {formError && <Banner status="error" title={formError} collapsible={false} />}
      <FormLayout defaultOptionality="required">
        <TextInput label="Email" type="email" autoComplete="email" value={email} onChange={(v) => (clear(), setEmail(v))} status={fieldError('email')} />
        <TextInput label="Password" type="password" autoComplete="current-password" value={password} onChange={(v) => (clear(), setPassword(v))} onEnter={submit} status={fieldError('password')} />
      </FormLayout>
      <HStack justify="end">
        <Link href="/forgot-password" type="supporting" color="secondary">Forgot your password?</Link>
      </HStack>
      <Button label="Sign in" variant="primary" size="lg" width="100%" isLoading={isPending} onClick={submit} />
      <Text color="secondary">
        New to Massimo? <Link href={`/signup${next !== '/account' ? `?next=${encodeURIComponent(next)}` : ''}`}>Create an account</Link>
      </Text>
    </VStack>
  );
}
