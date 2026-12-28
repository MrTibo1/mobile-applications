import { updateAccountName } from './authService';
import { getSupabaseClient } from './supabaseClient';

/** Gives the display name for a user id. */
export type NameLookup = (userId: string) => string;

/** The database's code for a value that must be unique but already exists. */
const UNIQUE_VIOLATION = '23505';

const UNKNOWN_MEMBER_NAME = 'Household member';

/**
 * Loads the names of the given users in one query. The only place that decides what a member is
 * called: the username, otherwise the full name, otherwise "Household member".
 */
export async function getProfileNames(userIds: string[]): Promise<NameLookup> {
  if (userIds.length === 0) return () => UNKNOWN_MEMBER_NAME;

  const { data, error } = await getSupabaseClient()
    .from('profiles')
    .select('id, username, full_name')
    .in('id', [...new Set(userIds)]);
  if (error) throw error;

  const names = new Map(data.map((profile) => [profile.id, profile.username || profile.full_name]));
  return (userId) => names.get(userId) || UNKNOWN_MEMBER_NAME;
}

/** The username of one user, or an empty string when none was chosen yet. */
export async function getUsername(userId: string): Promise<string> {
  const { data, error } = await getSupabaseClient()
    .from('profiles')
    .select('username')
    .eq('id', userId)
    .maybeSingle();
  if (error) throw error;
  return data?.username ?? '';
}

/** Saves the username other members see, and the copy kept with the login account. */
export async function updateUsername(userId: string, username: string): Promise<void> {
  const { error } = await getSupabaseClient()
    .from('profiles')
    .upsert({ id: userId, username, updated_at: new Date().toISOString() });
  if (error?.code === UNIQUE_VIOLATION) throw new Error('This username is already taken.');
  if (error) throw error;
  await updateAccountName(username);
}
