import { useCallback, useEffect, useState } from 'react';
import { router, useFocusEffect, type Href } from 'expo-router';
import { getOfflineSnapshot, saveOfflineSnapshot } from '../services/offlineCache';
import { useHouseholdShell } from '../state/HouseholdShellContext';
import { useRefreshStore } from '../state/useRefreshStore';
import { getErrorMessage } from '../utils/errors';
import { reportNetworkFailure } from './useNetworkStatus';
import type { OnlineAction } from './useOnlineAction';

interface HouseholdDataMessages {
  /** Shown offline when nothing was saved on this device. */
  notSaved: string;
  /** Shown when refreshing failed but a saved copy is available. */
  showingSaved: string;
  /** Shown when loading failed without a clear reason and there is no saved copy. */
  loadFailed: string;
}

interface HouseholdDataOptions<Data> {
  /** Where the offline copy is kept, or an empty string while the user is unknown. */
  cacheKey: string;
  /** Must keep the same identity between renders: a module function or useCallback. */
  fetchData: (householdId: number) => Promise<Data>;
  messages: HouseholdDataMessages;
  action: Pick<OnlineAction, 'isOnline' | 'setError'>;
}

interface LoadResult<Data> {
  data: Data | null;
  message: string;
}

async function loadSaved<Data>(cacheKey: string, messageIfFound: string, messageIfMissing: string): Promise<LoadResult<Data>> {
  const data = await getOfflineSnapshot<Data>(cacheKey);
  return { data, message: data ? messageIfFound : messageIfMissing };
}

/**
 * Loads household data each time the page is opened or asked to refresh, and keeps a copy for offline use. Falls back to
 * that copy when offline or when loading fails, and opens the setup page when there is no household.
 * `messages` is read when loading, so it should be a constant.
 */
export function useHouseholdData<Data>({ cacheKey, fetchData, messages, action }: HouseholdDataOptions<Data>) {
  const { household, isLoading: isHouseholdLoading } = useHouseholdShell();
  const { isOnline, setError } = action;
  const [data, setData] = useState<Data | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const householdId = household?.id;
  const refreshKey = useRefreshStore((state) => state.refreshKey);

  useFocusEffect(useCallback(() => {
    if (isHouseholdLoading) return undefined;
    if (!householdId) {
      if (isOnline) router.replace('/(app)/household' as Href);
      else setError('No saved household is available while offline.');
      setIsLoading(false);
      return undefined;
    }

    const load = async (): Promise<LoadResult<Data>> => {
      if (!isOnline) return loadSaved<Data>(cacheKey, '', messages.notSaved);
      try {
        return { data: await fetchData(householdId), message: '' };
      } catch (loadError) {
        reportNetworkFailure(loadError);
        return loadSaved<Data>(cacheKey, messages.showingSaved, getErrorMessage(loadError, messages.loadFailed));
      }
    };

    let isActive = true;
    void load().then((result) => {
      if (!isActive) return;
      setData(result.data);
      setError(result.message);
      setIsLoading(false);
    });
    return () => { isActive = false; };
  }, [cacheKey, fetchData, householdId, isHouseholdLoading, isOnline, messages, refreshKey, setError]));

  useEffect(() => {
    if (data && cacheKey) void saveOfflineSnapshot(cacheKey, data);
  }, [cacheKey, data]);

  /** Loads the latest data after a change; errors are left to the caller. */
  const reload = async () => {
    if (householdId) setData(await fetchData(householdId));
  };

  return { household, data, setData, isLoading, reload };
}
