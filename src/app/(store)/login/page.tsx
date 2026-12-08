import type {Metadata} from 'next';
import {AuthShell} from '@/components/auth/AuthShell';
import {SignInForm} from '@/components/auth/SignInForm';

export const metadata: Metadata = {title: 'Sign in', robots: {index: false}};

export default function LoginPage() {
  return (
    <AuthShell title="Welcome back" intro="Sign in to see your orders, saved addresses and wishlist.">
      <SignInForm />
    </AuthShell>
  );
}
