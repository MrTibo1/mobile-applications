import type * as Device from './deviceNotifications';

// The web version has no notifications.

export const areNotificationsSupported: boolean = false;

export const areNotificationsAllowed: typeof Device.areNotificationsAllowed = async () => false;
export const requestNotificationPermission: typeof Device.requestNotificationPermission = async () => false;
export const showNotification: typeof Device.showNotification = async () => {};
export const cancelPlannedNotifications: typeof Device.cancelPlannedNotifications = async () => {};
export const setBackgroundCheck: typeof Device.setBackgroundCheck = async () => {};
export const subscribeToNotificationTaps: typeof Device.subscribeToNotificationTaps = () => () => {};
