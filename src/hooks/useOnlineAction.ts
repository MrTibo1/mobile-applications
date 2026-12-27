import { useRef, useState } from 'react';
import { getErrorMessage } from '../utils/errors';
import { reportNetworkFailure, useNetworkStatus } from './useNetworkStatus';

/**
 * Runs changes that need a connection, one at a time, and keeps their busy state and error message.
 * `run` returns whether the action succeeded, so callers can close a form only after a real save.
 */
export function useOnlineAction() {
  const isOnline = useNetworkStatus();
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState('');
  const inProgress = useRef(false);

  const run = async (action: () => Promise<void>, fallbackMessage: string): Promise<boolean> => {
    if (inProgress.current) return false;
    if (!isOnline) {
      setError('You are offline. Reconnect to save changes.');
      return false;
    }

    inProgress.current = true;
    setIsBusy(true);
    setError('');
    try {
      await action();
      return true;
    } catch (actionError) {
      reportNetworkFailure(actionError);
      setError(getErrorMessage(actionError, fallbackMessage));
      return false;
    } finally {
      inProgress.current = false;
      setIsBusy(false);
    }
  };

  return { isOnline, isBusy, error, setError, run };
}
