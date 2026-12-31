import { useEffect, useState } from 'react';
import { getReceiveInvitesPreference, setReceiveInvitesPreference } from '../../services/householdService';
import { reportNetworkFailure } from '../../hooks/useNetworkStatus';
import { useOnlineAction } from '../../hooks/useOnlineAction';
import { getErrorMessage } from '../../utils/errors';
import { PreferenceSwitch } from '../common/PreferenceSwitch';

export function ReceiveInvitesPreference() {
  const { isOnline, isBusy, error, setError, run } = useOnlineAction();
  const [enabled, setEnabled] = useState(true);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    void getReceiveInvitesPreference()
      .then((preference) => {
        if (active) setEnabled(preference);
      })
      .catch((loadError: unknown) => {
        reportNetworkFailure(loadError);
        if (active) setError(getErrorMessage(loadError, 'Unable to load invite preferences.'));
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => { active = false; };
  }, [setError]);

  const handleChange = async (value: boolean) => {
    setEnabled(value);
    const isSaved = await run(() => setReceiveInvitesPreference(value), 'Unable to update invite preferences.');
    if (!isSaved) setEnabled(!value);
  };

  return (
    <PreferenceSwitch
      label="Receive household invitations"
      description="You can change this setting at any time."
      value={enabled}
      onChange={handleChange}
      disabled={isLoading || isBusy || !isOnline}
      error={error}
    />
  );
}
