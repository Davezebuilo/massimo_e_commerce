import {StoreShell} from '@/components/store/StoreShell';
import {NotFoundMessage} from '@/components/store/NotFoundMessage';
import {listCategories} from '@/lib/api/catalog';
import {getSettings} from '@/lib/api/settings';

// URLs that match no route render here, outside the (store) layout, so this brings its own shell.
export default async function NotFound() {
  const [clothing, jewelry, settings] = await Promise.all([listCategories('clothing'), listCategories('jewelry'), getSettings()]);
  return (
    <StoreShell categories={{clothing, jewelry}} announcement={settings.announcement} currencies={settings.currencies}>
      <NotFoundMessage />
    </StoreShell>
  );
}
