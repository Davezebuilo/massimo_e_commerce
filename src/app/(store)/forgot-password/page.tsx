import type {Metadata} from 'next';
import {AuthShell} from '@/components/auth/AuthShell';
import {ForgotPasswordForm} from '@/components/auth/ForgotPasswordForm';

export const metadata: Metadata = {title: 'Reset your password', robots: {index: false}};

export default function ForgotPasswordPage() {
  return (
    <AuthShell title="Reset your password" intro="Enter your email and we’ll send you a link to choose a new one.">
      <ForgotPasswordForm />
    </AuthShell>
  );
}
