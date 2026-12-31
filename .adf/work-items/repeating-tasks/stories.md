# Stories: repeating tasks and a clearer tasks page

Deadline: final app submission 2027-01-01.

## Decisions (user, 2026-12-31)
- **Schedule:** fixed. The next due date counts from the old due date, not from the day the task was done.
- **Choices:** daily, weekly or monthly.
- **Assignee:** the next task keeps the same person.
- **Payments:** postponed.

### Story_013: Repeat a task
As a household member, I want a task to come back by itself so that I do not have to add it again.
1. Given a weekly task due Monday, when it is completed on Tuesday, then a new open task is due the next Monday.
2. Missed turns are skipped: the next due date is never in the past.
3. The next task keeps the text, the assignee and the repeat choice.
4. Undoing a completion removes the next task again, unless that one was completed too.
5. A repeating task always has a due date: without one it becomes due today, and clearing the date stops the repeat.
6. Two members completing the same task add only one next task.

### Story_014: Find my tasks quickly
As a household member, I want to filter the tasks so that I see what I have to do.
1. The filters are To do, Mine, Overdue, Unassigned and Done.
2. The summary counts overdue tasks, tasks due within 3 days and my open tasks.
3. A task added while Mine is chosen is assigned to me by default.

### Story_015: Compact task cards
As a household member, I want short task cards so that the list is easy to read.
1. A closed card shows the text, due date, assignee and repeat choice.
2. Opening a card shows the controls to change or delete the task.

### Story_016: Delete a shopping item
Every item on a shopping list can be deleted.

### Story_017: Flash on the scanner
The camera shows a flash button when the device has a light the app can control.

### Story_018: Settings screen
The profile page becomes a settings screen, opened with the gear in the header.
