import {Suspense} from 'react';
import type {Metadata} from 'next';
import {Skeleton} from '@astryxdesign/core/Skeleton';
import {requireStaff} from '@/lib/session';
import {getSettings} from '@/lib/api/settings';
import {adminListTeam} from '@/lib/api/admin';
import {AdminPage} from '@/components/admin/AdminPage';
import {SettingsForm} from '@/components/admin/SettingsForm';

export const metadata: Metadata = {title: 'Settings'};

async function Settings() {
  const owner = await requireStaff('/admin/settings', ['owner']);
  const [settings, team] = await Promise.all([getSettings(), adminListTeam()]);
  return <SettingsForm settings={settings} team={team} currentUserId={owner.id} />;
}

export default function SettingsPage() {
  return (
    <AdminPage title="Settings" description="Owner only." width={1000}>
      <Suspense fallback={<Skeleton height={600} />}>
        <Settings />
      </Suspense>
    </AdminPage>
  );
}
