# Development summary: repeating-tasks

## How repeating works
- `tasks.repeat_interval` holds the choice and `tasks.repeated_from` links a task to the one before it (`supabase/migrations/20261231120000_repeating_tasks.sql`).
- The app calculates the next due date in the member's own time zone (`src/utils/repeat.ts`).
- The database function `set_task_completed` completes the task and adds the next one in a single step.

## Tasks page
- `src/utils/taskFilters.ts` is the only definition of overdue, due soon and the filters.
- `ChoiceChips` is shared by the filters and the repeat choice.
- "Add new" creates a task called "New task" right away and opens its card with the name selected. This replaces the separate new-task form of Story_002.
- Changes to the same task are saved one after the other (`useOptimisticChanges`), so a tap right after typing a name is not lost.

## Checks
- Typecheck passes.
- The next due date was checked for daily, weekly and monthly tasks, missed turns, short months and the change to summer time.
- Checked in the web version with the demo account: adding, completing, undoing and deleting a weekly task, the filters, deleting a shopping item, the settings screen, and the flash button with a simulated camera.
- Tested by the user on a real phone on 2026-12-31 (release build): the flash, scanning with the flash on, a repeating task and undoing it, deleting a shopping item, and the settings screen.
- Not checked: two members completing the same task at once.

## Known limits
- A monthly task on the 31st moves to the last day of a shorter month and then keeps that day.
- In a browser the flash button only shows when the browser can control the light.
