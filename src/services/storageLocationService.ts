import { getSupabaseClient } from './supabaseClient';

export interface StorageLocation {
  id: number;
  name: string;
}

/** Trims a location name and refuses an empty one (Story_007 AC 4). */
function cleanLocationName(name: string): string {
  const cleanName = name.trim();
  if (!cleanName) throw new Error('Enter a location name.');
  return cleanName;
}

export async function getStorageLocations(householdId: number): Promise<StorageLocation[]> {
  const { data, error } = await getSupabaseClient()
    .from('storage_locations')
    .select('id, name')
    .eq('household_id', householdId)
    .order('name', { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export async function createStorageLocation(householdId: number, name: string): Promise<StorageLocation> {
  const { data, error } = await getSupabaseClient()
    .from('storage_locations')
    .insert({ household_id: householdId, name: cleanLocationName(name) })
    .select('id, name')
    .single();
  if (error) throw error;
  return data;
}

export async function renameStorageLocation(
  householdId: number,
  locationId: number,
  name: string,
): Promise<void> {
  const { error } = await getSupabaseClient()
    .from('storage_locations')
    .update({ name: cleanLocationName(name) })
    .eq('id', locationId)
    .eq('household_id', householdId);
  if (error) throw error;
}

/** Deletes a location. The database keeps its items, without a location (BR-STOCK-005). */
export async function deleteStorageLocation(householdId: number, locationId: number): Promise<void> {
  const { error } = await getSupabaseClient()
    .from('storage_locations')
    .delete()
    .eq('id', locationId)
    .eq('household_id', householdId);
  if (error) throw error;
}
