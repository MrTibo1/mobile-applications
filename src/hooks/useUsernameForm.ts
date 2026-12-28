import { useEffect, useState } from 'react';
import { getUsername, updateUsername } from '../services/profileService';
import { getErrorMessage } from '../utils/errors';
import { parseUsername } from '../utils/username';
import { reportNetworkFailure } from './useNetworkStatus';
import { useOnlineAction } from './useOnlineAction';

/** Loads the user's current username and saves a new one. */
export function useUsernameForm(userId: string) {
  const { isOnline, isBusy, error, setError, run } = useOnlineAction();
  const [username, setUsername] = useState('');
  const [isLoaded, setIsLoaded] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (!isOnline || isLoaded) return undefined;
    let isActive = true;

    getUsername(userId)
      .then((savedUsername) => {
        if (!isActive) return;
        setUsername(savedUsername);
        setIsLoaded(true);
        setError('');
      })
      .catch((loadError: unknown) => {
        reportNetworkFailure(loadError);
        if (isActive) setError(getErrorMessage(loadError, 'Unable to load your username.'));
      });
    return () => { isActive = false; };
  }, [isLoaded, isOnline, setError, userId]);

  const changeUsername = (value: string) => {
    setNotice('');
    setUsername(value);
  };

  const handleSave = async () => {
    setNotice('');
    await run(async () => {
      const validUsername = parseUsername(username);
      await updateUsername(userId, validUsername);
      setUsername(validUsername);
      setNotice('Username saved.');
    }, 'Unable to save your username.');
  };

  return { username, notice, error, isBusy, canEdit: isOnline && isLoaded, changeUsername, handleSave };
}
