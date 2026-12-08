import {defaultSettings, type StoreSettings} from '@/lib/settings';

// shortcut: settings live in server memory (reset on restart); Phase 3 stores them in Postgres.
const g = globalThis as unknown as {__massimoSettings?: StoreSettings};
export const settingsStore = {
  get: (): StoreSettings => (g.__massimoSettings ??= structuredClone(defaultSettings)),
  set: (next: StoreSettings) => {
    g.__massimoSettings = next;
  },
};
