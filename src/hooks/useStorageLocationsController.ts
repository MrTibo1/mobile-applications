import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import {
  createStorageLocation,
  deleteStorageLocation,
  getStorageLocations,
  renameStorageLocation,
  type StorageLocation,
} from '../services/storageLocationService';
import { useHouseholdShell } from '../state/HouseholdShellContext';
import { getErrorMessage } from '../utils/errors';
import { reportNetworkFailure } from './useNetworkStatus';
import { useOnlineAction } from './useOnlineAction';

/** The household's storage locations: add, rename and delete (Story_007, Story_012). */
export function useStorageLocationsController() {
  const { household, isLoading: isHouseholdLoading } = useHouseholdShell();
  const { isOnline, isBusy, error, setError, run } = useOnlineAction();
  const [locations, setLocations] = useState<StorageLocation[] | null>(null);
  const householdId = household?.id;

  useFocusEffect(useCallback(() => {
    if (!householdId || !isOnline) return undefined;
    let active = true;

    getStorageLocations(householdId)
      .then((loaded) => { if (active) setLocations(loaded); })
      .catch((loadError: unknown) => {
        reportNetworkFailure(loadError);
        if (active) setError(getErrorMessage(loadError, 'Unable to load locations.'));
      });
    return () => { active = false; };
  }, [householdId, isOnline, setError]));

  /** Runs one change and shows the list as the server now has it. */
  const change = async (
    action: (householdId: number) => Promise<unknown>,
    fallbackMessage: string,
  ): Promise<boolean> => {
    if (!householdId) return false;
    return run(async () => {
      await action(householdId);
      setLocations(await getStorageLocations(householdId));
    }, fallbackMessage);
  };

  return {
    locations,
    isLoading: isHouseholdLoading,
    isOnline,
    isBusy,
    error,
    handleAdd: (name: string) =>
      change((id) => createStorageLocation(id, name), 'Unable to add this location.'),
    handleRename: (location: StorageLocation, name: string) =>
      change((id) => renameStorageLocation(id, location.id, name), 'Unable to rename this location.'),
    handleDelete: (location: StorageLocation) =>
      change((id) => deleteStorageLocation(id, location.id), 'Unable to delete this location.'),
  };
}
