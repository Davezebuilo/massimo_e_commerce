import type {Metadata} from 'next';
import {AuthShell} from '@/components/auth/AuthShell';
import {ResetPasswordForm} from '@/components/auth/ResetPasswordForm';

export const metadata: Metadata = {title: 'Choose a new password', robots: {index: false}};

export default function ResetPasswordPage() {
  return (
    <AuthShell title="Choose a new password" intro="Pick something you don’t use elsewhere.">
      <ResetPasswordForm />
    </AuthShell>
  );
}
