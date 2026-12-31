import { useEffect } from 'react';
import { AppState } from 'react-native';
import { router } from 'expo-router';
import { areNotificationsSupported, subscribeToNotificationTaps } from '../services/deviceNotifications';
import { askForTaskNotifications, updateTaskNotifications } from '../services/taskNotificationService';
import { useRefreshStore } from '../state/useRefreshStore';
import { reportNetworkFailure } from './useNetworkStatus';

/** How often to look for new tasks while the app is open. */
const CHECK_INTERVAL_MS = 60_000;

/** Updates the notifications without making anyone wait; a failure is made up for by the next check. */
export function refreshTaskNotifications(): void {
  updateTaskNotifications().catch((error: unknown) => {
    reportNetworkFailure(error);
    console.warn('Unable to update the task notifications.', error);
  });
}

/** Keeps notifications up to date while the app is open, and opens the tasks when one is tapped. */
export function useTaskNotifications(isOnline: boolean): void {
  useEffect(() => subscribeToNotificationTaps(() => {
    router.replace('/tasks');
    useRefreshStore.getState().requestRefresh();
  }), []);

  useEffect(() => {
    if (!areNotificationsSupported || !isOnline) return undefined;

    void askForTaskNotifications()
      .catch((error: unknown) => console.warn('Unable to ask for notifications.', error))
      .then(refreshTaskNotifications);

    const checkWhenOpen = () => {
      if (AppState.currentState === 'active') refreshTaskNotifications();
    };
    const timer = setInterval(checkWhenOpen, CHECK_INTERVAL_MS);
    const subscription = AppState.addEventListener('change', checkWhenOpen);
    return () => {
      clearInterval(timer);
      subscription.remove();
    };
  }, [isOnline]);
}
