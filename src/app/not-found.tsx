import {StoreShell} from '@/components/store/StoreShell';
import {NotFoundMessage} from '@/components/store/NotFoundMessage';
import {listCategories} from '@/lib/api/catalog';

// URLs that match no route render here, outside the (store) layout, so this brings its own shell.
export default async function NotFound() {
  const [clothing, jewelry] = await Promise.all([listCategories('clothing'), listCategories('jewelry')]);
  return (
    <StoreShell categories={{clothing, jewelry}}>
      <NotFoundMessage />
    </StoreShell>
  );
}
