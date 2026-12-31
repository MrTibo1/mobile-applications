import { planTaskNotifications, type AssignedTask, type NotificationHistory } from '../utils/taskNotifications';
import {
  areNotificationsAllowed,
  areNotificationsSupported,
  cancelPlannedNotifications,
  requestNotificationPermission,
  setBackgroundCheck,
  showNotification,
} from './deviceNotifications';
import { getOfflineSnapshot, saveOfflineSnapshot } from './offlineCache';
import { getSupabaseClient } from './supabaseClient';

/** Name of the check that runs while the app is closed. */
export const TASK_NOTIFICATION_CHECK = 'task-notification-check';

const PREFERENCE_KEY = 'task-notifications-enabled';
const ASKED_KEY = 'task-notifications-asked';
const historyKey = (userId: string) => `task-notifications:${userId}`;

/** Whether the member wants notifications on this device. They are on until switched off. */
async function isPreferenceOn(): Promise<boolean> {
  return await getOfflineSnapshot<boolean>(PREFERENCE_KEY) ?? true;
}

export async function areTaskNotificationsOn(): Promise<boolean> {
  return await isPreferenceOn() && await areNotificationsAllowed();
}

async function getAssignedTasks(userId: string): Promise<AssignedTask[]> {
  const { data, error } = await getSupabaseClient()
    .from('tasks')
    .select('id, message, deadline, is_completed, updated_by, repeated_from')
    .eq('assigned_to', userId)
    .order('id', { ascending: false });
  if (error) throw error;
  return data.map((row) => ({
    id: row.id,
    message: row.message,
    deadline: row.deadline,
    isCompleted: row.is_completed,
    updatedBy: row.updated_by,
    repeatedFrom: row.repeated_from,
  }));
}

async function updateNotifications(): Promise<void> {
  const { data, error } = await getSupabaseClient().auth.getSession();
  if (error) throw error;
  const userId = data.session?.user.id;
  const isOn = userId !== undefined && await areTaskNotificationsOn();
  await setBackgroundCheck(TASK_NOTIFICATION_CHECK, isOn);

  if (!isOn) {
    await cancelPlannedNotifications();
    // Forgetting the history keeps tasks from this period quiet when notifications are switched on again.
    if (userId) await saveOfflineSnapshot<NotificationHistory | null>(historyKey(userId), null);
    return;
  }

  const history = await getOfflineSnapshot<NotificationHistory>(historyKey(userId));
  const plan = planTaskNotifications(await getAssignedTasks(userId), history, userId, new Date());

  for (const task of plan.newAssignments) {
    await showNotification({ id: `task-assigned-${task.id}`, title: 'New task for you', body: task.message });
  }
  const reminders = plan.reminders.map(({ taskId, title, message, date }) =>
    ({ id: `task-due-${taskId}`, title, body: message, date }));
  await cancelPlannedNotifications(reminders.map(({ id }) => id));
  for (const reminder of reminders) await showNotification(reminder);
  await saveOfflineSnapshot(historyKey(userId), plan.history);
}

let lastUpdate: Promise<void> = Promise.resolve();

/**
 * Announces newly assigned tasks and plans the due date reminders of the signed-in member, or removes
 * everything planned when nobody is signed in. Runs one at a time, so nothing is announced twice.
 */
export function updateTaskNotifications(): Promise<void> {
  if (!areNotificationsSupported) return Promise.resolve();
  const update = lastUpdate.then(updateNotifications);
  lastUpdate = update.catch(() => {});
  return update;
}

/** Asks for permission the first time the app is used; later the member can do so in the settings. */
export async function askForTaskNotifications(): Promise<void> {
  // Android also reports "denied" when it was never asked, so the app remembers that it asked.
  if (await getOfflineSnapshot<boolean>(ASKED_KEY)) return;
  await requestNotificationPermission();
  await saveOfflineSnapshot(ASKED_KEY, true);
}

/** Switches notifications on or off for this device; returns false when the phone does not allow them. */
export async function setTaskNotifications(isOn: boolean): Promise<boolean> {
  if (isOn && !await requestNotificationPermission()) return false;
  await saveOfflineSnapshot(PREFERENCE_KEY, isOn);
  return true;
}
