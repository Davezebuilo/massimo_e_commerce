import {StoreShell} from '@/components/store/StoreShell';
import {listCategories} from '@/lib/api/catalog';
import {getSettings} from '@/lib/api/settings';

export default async function StoreLayout({children}: {children: React.ReactNode}) {
  const [clothing, jewelry, settings] = await Promise.all([listCategories('clothing'), listCategories('jewelry'), getSettings()]);
  return (
    <StoreShell categories={{clothing, jewelry}} announcement={settings.announcement} currencies={settings.currencies}>
      {children}
    </StoreShell>
  );
}
