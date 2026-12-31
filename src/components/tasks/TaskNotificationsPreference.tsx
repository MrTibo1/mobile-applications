import { useEffect, useState } from 'react';
import { areNotificationsSupported } from '../../services/deviceNotifications';
import { areTaskNotificationsOn, setTaskNotifications } from '../../services/taskNotificationService';
import { refreshTaskNotifications } from '../../hooks/useTaskNotifications';
import { getErrorMessage } from '../../utils/errors';
import { PreferenceSwitch } from '../common/PreferenceSwitch';
import { Card } from '../primitives/Card';

/** Switches task notifications on this phone on or off. Browsers have none, so nothing shows there. */
export function TaskNotificationsPreference() {
  const [isOn, setIsOn] = useState(false);
  const [isBusy, setIsBusy] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isActive = true;
    areTaskNotificationsOn()
      .then((result) => { if (isActive) setIsOn(result); })
      .catch((loadError: unknown) => {
        if (isActive) setError(getErrorMessage(loadError, 'Unable to load this setting.'));
      })
      .finally(() => { if (isActive) setIsBusy(false); });
    return () => { isActive = false; };
  }, []);

  const handleChange = async (value: boolean) => {
    setIsBusy(true);
    setError('');
    try {
      if (await setTaskNotifications(value)) {
        setIsOn(value);
        refreshTaskNotifications();
      } else {
        setError("Your phone blocks notifications from this app. Allow them in the phone's settings and try again.");
      }
    } catch (saveError) {
      setError(getErrorMessage(saveError, 'Unable to change this setting.'));
    }
    setIsBusy(false);
  };

  if (!areNotificationsSupported) return null;

  return (
    <Card>
      <PreferenceSwitch
        label="Task notifications"
        description="On this phone, when you are assigned a task and the day before one of your tasks is due."
        value={isOn}
        onChange={handleChange}
        disabled={isBusy}
        error={error}
      />
    </Card>
  );
}
