import type {Metadata} from 'next';
import {Text} from '@astryxdesign/core/Text';
import {Link} from '@astryxdesign/core/Link';
import {AuthShell} from '@/components/auth/AuthShell';
import {TrackOrderForm} from '@/components/account/TrackOrderForm';

export const metadata: Metadata = {title: 'Track an order'};

export default function TrackOrderPage() {
  return (
    <AuthShell title="Track an order" intro="Enter the order number from your confirmation email and the email you checked out with.">
      <TrackOrderForm />
      <Text color="secondary">
        Have an account? <Link href="/account/orders">See all your orders</Link>
      </Text>
    </AuthShell>
  );
}
