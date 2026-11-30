import { LocalStorageAdapter } from '@/lib/storage/localStorageAdapter';
import {
  isSupabaseConfigured,
  SupabaseStorageAdapter,
} from '@/lib/storage/supabaseAdapter';
import type { StorageAdapter } from '@/types/kaamhisaab';

export { LocalStorageAdapter, LOCAL_STORAGE_KEY } from '@/lib/storage/localStorageAdapter';
export {
  SupabaseStorageAdapter,
  isSupabaseConfigured,
} from '@/lib/storage/supabaseAdapter';
export type { StorageAdapter, StorageMode } from '@/types/kaamhisaab';

let singletonAdapter: StorageAdapter | null = null;

/** Returns the active StorageAdapter singleton (Supabase when configured, else localStorage). */
export function getStorageAdapter(): StorageAdapter {
  if (!singletonAdapter) {
    singletonAdapter = isSupabaseConfigured()
      ? new SupabaseStorageAdapter()
      : new LocalStorageAdapter();
  }
  return singletonAdapter;
}

/** Creates a fresh SupabaseStorageAdapter instance (for explicit Supabase-authenticated mode). */
export function createSupabaseStorageAdapter(): SupabaseStorageAdapter {
  return new SupabaseStorageAdapter();
}

/** Creates a fresh LocalStorageAdapter instance (for demo/offline mode). */
export function createLocalStorageAdapter(): LocalStorageAdapter {
  return new LocalStorageAdapter();
}

export function createStorageAdapter(): StorageAdapter {
  return isSupabaseConfigured() ? new SupabaseStorageAdapter() : new LocalStorageAdapter();
}
