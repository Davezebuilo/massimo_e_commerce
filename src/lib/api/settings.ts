import type {StoreSettings} from '@/lib/settings';
import {settingsStore} from './_mock/settings';

/** Current store settings. Safe to read anywhere: nothing in them is secret. */
export async function getSettings(): Promise<StoreSettings> {
  return settingsStore.get();
}
