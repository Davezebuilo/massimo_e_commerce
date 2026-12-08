import {StoreShell} from '@/components/store/StoreShell';
import {listCategories} from '@/lib/api/catalog';

export default async function StoreLayout({children}: {children: React.ReactNode}) {
  const [clothing, jewelry] = await Promise.all([listCategories('clothing'), listCategories('jewelry')]);
  return <StoreShell categories={{clothing, jewelry}}>{children}</StoreShell>;
}
