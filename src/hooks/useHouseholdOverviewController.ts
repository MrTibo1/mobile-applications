import { useEffect, useState } from 'react';
import {
  acceptHouseholdInvite,
  getHouseholdMembers,
  getPendingHouseholdInvites,
  ignoreHouseholdInvite,
  type HouseholdMember,
  type PendingHouseholdInvite,
} from '../services/householdService';
import { useHouseholdShell } from '../state/HouseholdShellContext';
import { getErrorMessage } from '../utils/errors';
import { reportNetworkFailure } from './useNetworkStatus';
import { useOnlineAction } from './useOnlineAction';

/** The overview page: the household's members and the invitations waiting for this user. */
export function useHouseholdOverviewController() {
  const { household, isLoading: isHouseholdLoading, refreshHousehold } = useHouseholdShell();
  const { isOnline, error, setError, run, refresh } = useOnlineAction();
  const [members, setMembers] = useState<HouseholdMember[]>([]);
  const [invites, setInvites] = useState<PendingHouseholdInvite[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [workingInviteId, setWorkingInviteId] = useState<string | null>(null);

  // Also runs after joining, creating or leaving, because the household changes then.
  useEffect(() => {
    if (isHouseholdLoading) return undefined;
    if (!isOnline) {
      setMembers([]);
      setInvites([]);
      setIsLoading(false);
      return undefined;
    }

    let isActive = true;
    Promise.all([
      household ? getHouseholdMembers(household.id, household.ownerId) : [],
      getPendingHouseholdInvites(),
    ]).then(([loadedMembers, loadedInvites]) => {
      if (!isActive) return;
      setMembers(loadedMembers);
      setInvites(loadedInvites);
      setError('');
    }).catch((loadError: unknown) => {
      reportNetworkFailure(loadError);
      if (!isActive) return;
      setError(household
        ? 'Unable to refresh household details. Showing the saved household.'
        : getErrorMessage(loadError, 'Unable to load household.'));
    }).finally(() => {
      if (isActive) setIsLoading(false);
    });
    return () => { isActive = false; };
  }, [household, isHouseholdLoading, isOnline, setError]);

  const handleInviteResponse = async (invite: PendingHouseholdInvite, isAccepted: boolean) => {
    setWorkingInviteId(invite.inviteId);
    await run(async () => {
      if (isAccepted) await acceptHouseholdInvite(invite.inviteId);
      else await ignoreHouseholdInvite(invite.inviteId);

      await refresh(async () => {
        if (isAccepted) await refreshHousehold();
        setInvites(await getPendingHouseholdInvites());
      });
    }, 'Unable to respond to invitation.');
    setWorkingInviteId(null);
  };

  return { household, isOnline, members, invites, isLoading, workingInviteId, error, handleInviteResponse };
}
