import type {Metadata} from 'next';
import {AuthShell} from '@/components/auth/AuthShell';
import {SignUpForm} from '@/components/auth/SignUpForm';

export const metadata: Metadata = {title: 'Create an account', robots: {index: false}};

export default function SignUpPage() {
  return (
    <AuthShell title="Create an account" intro="Track orders, save addresses and check out faster.">
      <SignUpForm />
    </AuthShell>
  );
}
