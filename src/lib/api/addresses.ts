import type {SavedAddress} from '@/lib/types';
import {users} from './_mock/users';

export async function listAddresses(customerId: string): Promise<SavedAddress[]> {
  return users.get(customerId)?.addresses ?? [];
}
