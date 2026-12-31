## House manager app
Live web version: https://mobile-applications-zeta.vercel.app

Source code: https://github.com/MrTibo1/mobile-applications

### Login
Use this demo account, or create your own on the register screen.

|demo@example.net |demodemo|
|-----------------|--------|
|demo2@example.net|demodemo|

### Features
- **Tasks:** due dates, assigning to a member, repeating daily, weekly or monthly, filters, and a count of overdue tasks.
- **Notifications:** when someone assigns you a task, and the day before one of your tasks is due (Android app).
- **Shopping lists:** shared lists that link to the stock.
- **Stock:** quantities, storage locations, low-stock warnings and barcode scanning.
- **Household:** inviting members by email.
- **Settings:** username, account details, notifications and invitations. Open it with the gear at the top right.
- **Offline:** saved data stays readable without a connection.

### Native feature: camera
The barcode scanner uses the phone's camera, its flash and its vibration motor.

To test it on an Android phone:
1. Log in and open **Stock**, then open the scanner.
2. Tap **Turn on camera** and allow the camera.
3. Point it at the barcode of a product. The phone vibrates and the app shows the product, or a form to add it when it is new.
4. Tap the flash button in the corner of the camera to switch the light on or off.

### Native feature: notifications
- **New task:** the app looks for tasks others assigned to you when it opens, every minute while it is open, and about every 15 minutes while it is closed. Android can delay that last one to save battery.
- **Task due:** arrives at 9:00 on the day before the due date. When it is already too late for that, it arrives at 9:00 on the due date. Android may show it up to an hour later.

To test it, you need two accounts in one household:
1. Log in on an Android phone and allow notifications.
2. With the other account, for example in the web version, assign a task to the first account.
3. Keep the app open for a minute, or close it and open it again. The phone shows "New task for you", and tapping it opens the tasks.

### Target
Everyone who wants a simple app to keep track of common household things like chores, shopping, kitchen and storage stock and payments (who owes money)

## Roadmap

Has to have
- [x] To-do
  - [x] One time tasks
  - [x] Assigned tasks
  - [x] Repeating tasks
- [x] Stock management
  - [x] Barcode scanning
- [x] Shopping lists
  - [x] Link to stock items
- [x] Settings and profile
- [ ] Payment management

Nice to have
- [x] Reminders and notifications
- [ ] Receipt scanning

### Competitors

Apps such as KitchenPal, Google Keep Notes