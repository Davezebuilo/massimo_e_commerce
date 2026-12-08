'use client';

import {useState} from 'react';
import {useRouter, useSearchParams} from 'next/navigation';
import {VStack} from '@astryxdesign/core/Stack';
import {TextInput} from '@astryxdesign/core/TextInput';
import {Button} from '@astryxdesign/core/Button';
import {Banner} from '@astryxdesign/core/Banner';
import {resetPassword} from '@/lib/api/auth';
import {PASSWORD_MIN} from '@/lib/account';
import {useActionForm} from './useActionForm';

export function ResetPasswordForm() {
  const router = useRouter();
  const token = useSearchParams().get('token') ?? '';
  const [password, setPassword] = useState('');
  const {isPending, run, fieldError, result, clear} = useActionForm();
  const submit = () => run(() => resetPassword({token, password}), () => router.replace('/account'));

  if (!token) {
    return <Banner status="error" title="This reset link is incomplete" description="Open the link from your email again, or request a new one." endContent={<Button label="Request link" size="sm" href="/forgot-password" />} collapsible={false} />;
  }
  return (
    <VStack gap={5}>
      {result && !result.ok && !result.fields && (
        <Banner status="error" title={result.message} endContent={<Button label="Request link" size="sm" href="/forgot-password" />} collapsible={false} />
      )}
      <TextInput
        label="New password"
        type="password"
        autoComplete="new-password"
        description={`At least ${PASSWORD_MIN} characters. You’ll be signed out on other devices.`}
        value={password}
        onChange={(v) => (clear(), setPassword(v))}
        onEnter={submit}
        status={fieldError('password') ?? fieldError('token')}
      />
      <Button label="Save new password" variant="primary" size="lg" width="100%" isLoading={isPending} onClick={submit} />
    </VStack>
  );
}
