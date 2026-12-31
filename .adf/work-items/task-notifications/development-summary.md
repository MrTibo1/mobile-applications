# Development summary: task-notifications

## Requested
- A notification when a task is assigned to you.
- A notification when one of your assigned tasks is due soon.

## Decisions
- **Background check instead of push messages** (user, 2026-12-31). Push messages need a Firebase project and its keys. The check needs no accounts, but a new task can take 15 minutes or longer to be announced while the app is closed.
- **Due tasks are announced at 9:00 on the day before** (user, 2026-12-31), or at 9:00 on the due date when the day before has passed.
- **Android only.** The web version has no notifications.

## How it works
- `src/utils/taskNotifications.ts` decides what to announce. It has no side effects.
- `src/services/taskNotificationService.ts` loads the tasks assigned to the member, shows what is new and plans the reminders on the phone. Planned reminders also arrive without a connection.
- `src/services/taskNotificationCheck.ts` runs that same step while the app is closed. `index.ts` loads it before the router, because Android starts the check without opening a page.
- `src/services/deviceNotifications.ts` is the only file that uses the notification packages. Browsers use `deviceNotifications.web.ts`, which does nothing.
- The phone remembers per member what it announced, so nothing is announced twice.
- Not announced: tasks you assign to yourself, the next turn of a task you already had, and tasks you already had when you signed in on a phone.
- Signing out removes the planned reminders. The settings screen has a switch per phone.

## Checks
- Typecheck passes, and the web version builds without the notification packages.
- The rules in `taskNotifications.ts` were checked with 17 cases: reminder times, month end, summer time, repeating tasks, and nothing announced twice.
- On a real phone (Android 13, release build, 2026-12-31): the permission question, a reminder planned for 9:00 on the day before, the background check with the app closed, and the switch in the settings.
- Confirmed by the user on their phone: the notification for a newly assigned task arrives.
- Not checked: a reminder arriving, and tapping a notification.

## Known limits
- Reminders can arrive up to an hour after 9:00. An exact time needs an extra Android permission.
- Android can delay the check to save battery, and stops it when the app is force-stopped until the app is opened again.
- The app knows who last changed a task, not who assigned it. When you assign yourself a task on another device and someone edits it before your phone checks, it is announced as new.
- A due date changed on another device moves the reminder at the next check.
