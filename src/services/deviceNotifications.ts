import { registerTaskAsync, unregisterTaskAsync } from 'expo-background-task';
import * as Notifications from 'expo-notifications';
import { isTaskRegisteredAsync } from 'expo-task-manager';

// The phone's own notifications. Browsers use deviceNotifications.web.ts, which does nothing.

export interface DeviceNotification {
  /** A notification with the same id replaces the earlier one. */
  id: string;
  title: string;
  body: string;
  /** When to show it; right away when left out. */
  date?: Date;
}

export const areNotificationsSupported = true;

const CHANNEL_ID = 'tasks';

/** The shortest time between two background checks that Android allows. */
const CHECK_INTERVAL_MINUTES = 15;

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

/** Android only asks for permission once there is a channel to show notifications in. */
async function createChannel(): Promise<void> {
  await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name: 'Tasks',
    importance: Notifications.AndroidImportance.HIGH,
  });
}

export async function areNotificationsAllowed(): Promise<boolean> {
  return (await Notifications.getPermissionsAsync()).granted;
}

export async function requestNotificationPermission(): Promise<boolean> {
  await createChannel();
  return (await Notifications.requestPermissionsAsync()).granted;
}

export async function showNotification({ id, title, body, date }: DeviceNotification): Promise<void> {
  await createChannel();
  await Notifications.scheduleNotificationAsync({
    identifier: id,
    content: { title, body },
    trigger: date
      ? { type: Notifications.SchedulableTriggerInputTypes.DATE, date, channelId: CHANNEL_ID }
      : { channelId: CHANNEL_ID },
  });
}

/** Takes back notifications that are still to come, except the ones with the given ids. */
export async function cancelPlannedNotifications(idsToKeep: string[] = []): Promise<void> {
  const planned = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(planned
    .filter(({ identifier }) => !idsToKeep.includes(identifier))
    .map(({ identifier }) => Notifications.cancelScheduledNotificationAsync(identifier)));
}

export async function setBackgroundCheck(taskName: string, isEnabled: boolean): Promise<void> {
  if (await isTaskRegisteredAsync(taskName) === isEnabled) return;
  if (isEnabled) await registerTaskAsync(taskName, { minimumInterval: CHECK_INTERVAL_MINUTES });
  else await unregisterTaskAsync(taskName);
}

/** Reports each tapped notification once, including the one that opened the app. */
export function subscribeToNotificationTaps(onTap: () => void): () => void {
  const handleTap = () => {
    Notifications.clearLastNotificationResponse();
    onTap();
  };
  if (Notifications.getLastNotificationResponse()) handleTap();
  const subscription = Notifications.addNotificationResponseReceivedListener(handleTap);
  return () => subscription.remove();
}
