import { getSupabaseClient } from './supabaseClient';

/** Gives the display name for a user id. */
export type NameLookup = (userId: string) => string;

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
