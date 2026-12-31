import { BackgroundTaskResult } from 'expo-background-task';
import { defineTask } from 'expo-task-manager';
import { TASK_NOTIFICATION_CHECK, updateTaskNotifications } from './taskNotificationService';

/** Looks for newly assigned tasks while the app is closed. */
defineTask(TASK_NOTIFICATION_CHECK, async () => {
  try {
    await updateTaskNotifications();
    return BackgroundTaskResult.Success;
  } catch (error) {
    console.error('Unable to check for new tasks.', error);
    return BackgroundTaskResult.Failed;
  }
});
