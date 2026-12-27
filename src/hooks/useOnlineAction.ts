import { useRef, useState } from 'react';
import { getErrorMessage } from '../utils/errors';
import { reportNetworkFailure, useNetworkStatus } from './useNetworkStatus';

type Action = () => Promise<void>;

/**
 * Runs actions that need a connection and keeps their busy state and error message.
 * Every function returns whether the action succeeded, or never fails, so callers need no try/catch.
 */
export function useOnlineAction() {
  const isOnline = useNetworkStatus();
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState('');
  const isRunning = useRef(false);

  /** Runs an action, also while others are running. */
  const attempt = async (action: Action, fallbackMessage: string): Promise<boolean> => {
    if (!isOnline) {
      setError('You are offline. Reconnect to save changes.');
      return false;
    }
    setError('');
    try {
      await action();
      return true;
    } catch (actionError) {
      reportNetworkFailure(actionError);
      setError(getErrorMessage(actionError, fallbackMessage));
      return false;
    }
  };

  /** Runs one action at a time: a second call while busy is ignored, so nothing is saved twice. */
  const run = async (action: Action, fallbackMessage: string): Promise<boolean> => {
    if (isRunning.current) return false;
    isRunning.current = true;
    setIsBusy(true);
    try {
      return await attempt(action, fallbackMessage);
    } finally {
      isRunning.current = false;
      setIsBusy(false);
    }
  };

  /** Reloads after a successful save. A failure here must not look as if the save itself failed. */
  const refresh = async (reload: Action): Promise<void> => {
    try {
      await reload();
    } catch (reloadError) {
      reportNetworkFailure(reloadError);
      setError(`Your change was saved, but the page could not be refreshed: ${getErrorMessage(reloadError, 'unknown error')}`);
    }
  };

  return { isOnline, isBusy, error, setError, attempt, run, refresh };
}

export type OnlineAction = ReturnType<typeof useOnlineAction>;
