# Development summary: assigned-tasks

## Story_004 — Due-soon summary shows how many are assigned to me (status: Done, not run in the app)

Per the user's instruction ("finish the stories, no testing") this story was implemented and typechecked only. It was not run in the browser.

| File | Change | Story criteria |
| --- | --- | --- |
| `src/components/tasks/TaskDueSoonSummary.tsx` | new prop `currentUserId`; the due-soon rule moved into one function `isDueSoon` (not completed, due today through 3 days) used for both counts; new line "N assigned to you" counting due-soon tasks whose `assignedTo` is the signed-in member | AC 1, 2, 3, 4 |
| `app/(app)/tasks.tsx` | passes `user.id` as `currentUserId` | AC 1 |

- The existing due-soon count uses the same rule as before (behavior unchanged).
- The line also shows "0 assigned to you" when none are assigned to the member (AC 3).
- The count recomputes from the task list on every render, so it follows assignment and completion changes (AC 4) without extra code.
- Verification: `tsc --noEmit` passes. Boundary cases (due today, in 3 days, in 4 days, overdue, completed) are untested.

## Story_003 — Leaving the household clears that member's assignments (status: Done, untested)

No code was written for this story. The behavior comes from the foreign key `tasks_assignee_member_fkey ... ON DELETE SET NULL (assigned_to)` that the Story_001 migration created (ADR001), and `leave_household` was left unchanged. It was **not tested**: a rolled-back SQL test was declined earlier, and the user then asked for no further testing. The constraint definition was read back from the live database, but the "tasks become unassigned when a member leaves" outcome has never been observed. Treat it as unverified.

## Story_002 — Assign a member while creating a task (status: Done)

### Changes
| File | Change | Story criteria |
| --- | --- | --- |
| `src/services/taskService.ts` | `createTask` takes an optional `assignedTo` (default null) and saves it; a non-member assignee gives the friendly error "That person is no longer in the household." (shared helper `throwIfAssigneeNotMember`, also used by `setTaskAssignee`) | AC 1, 2, 4 |
| `src/hooks/useTasksController.ts` | draft assignee (`draftAssigneeId`, `draftAssigneeName`, `updateDraftAssignee`); `resetDraftFields` replaces four copies of the draft reset and now also clears the assignee; `persistTask` passes the assignee | AC 1, 2, 4 |
| `app/(app)/tasks.tsx` | the new-task row shows `TaskAssigneePicker` on its own line under the row, disabled offline | AC 1, 2, 3 |

Design note: the architecture put the picker "next to the date picker". The row is one horizontal line with the text input, and the picker expands its options inline, so it sits on its own line directly under the new-task row instead (same component as Story_001).

### Verification done
- `tsc --noEmit` passes.
- In the running app (task "Story 002 test task", then "Story 002 no assignee"):
  - AC 1: typed a task, picked Demo User, pressed Enter; the new task showed "Assigned to Demo User" and the database row has an assignee.
  - AC 2: added a task without picking anyone; it showed "Unassigned" and the database row has no assignee. The next draft also started as "Unassigned" (the previous choice does not carry over).
  - Typed text is kept when the picker is used (it does not blur-commit).
- Not verified: AC 3 (offline), AC 4 (member left before saving; the error path is code-only), empty-text rejection with an assignee chosen.
- Test data: the two test tasks were deleted with the app's "Delete completed" after the user's yes; the database now holds only the original task "PWA" in the demo household, unassigned.

## Story_001 — Set or clear the assignee of an existing task (status: Done)

Code is written and typechecks (`tsc --noEmit`, exit 0). The database migration was applied to the live Supabase project on 2026-12-23 with the user's approval, and read back: column `tasks.assigned_to` (uuid, nullable), constraint `tasks_assignee_member_fkey` (composite foreign key, `ON DELETE SET NULL (assigned_to)`) and `household_members_household_user_key` exist. Status stays `Doing` until the manual checks below pass in the running app.

### Changes
| File | Change | Story criteria |
| --- | --- | --- |
| `supabase/migrations/20261223120000_task_assignee.sql` (new) | `assigned_to` column, unique `(household_id, user_id)` on `household_members`, composite foreign key with `ON DELETE SET NULL (assigned_to)` (ADR001) | AC 5, 6; BR-ASSIGN-003, -005, -006; INV-TASK-001 |
| `src/services/database.types.ts` | `assigned_to` added to `tasks` Row/Insert/Update (hand-edited to match the migration) | all |
| `src/services/taskService.ts` | `assignedTo` and `assignedToName` on `HouseholdTask`; `assigned_to` read in `getTasks`; names looked up with the renamed `getProfileNames` (ADR002); new `setTaskAssignee`; foreign-key error mapped to "That person is no longer in the household." | AC 1 to 6 |
| `src/hooks/useTasksController.ts` | loads household members when online; new `handleAssigneeChange` (online only, shows the change at once, restores the task on failure) | AC 1 to 3, 5, 7 |
| `src/components/tasks/TaskAssigneePicker.tsx` (new) | shows "Assigned to X" or "Unassigned"; menu of members plus "Unassigned"; disabled offline but still shows the assignee | AC 1 to 3, 7; BR-ASSIGN-007 |
| `src/components/household/HouseholdTaskCard.tsx` | renders the picker; new props `members`, `onAssigneeChange` | AC 1 to 3, 7 |
| `app/(app)/tasks.tsx` | passes `members` and the assignee handler to each card | AC 1 to 3 |

### Change after first browser run
The first version of the picker used the shared floating `Menu`. In the running app the "Updated by" text in the same card was painted over the menu, so taps on the menu items never reached them. The picker now expands its options inline inside the card (`TaskAssigneePicker.tsx` rewritten; it also takes `assigneeId`), so nothing can cover it. Layout checked in the browser with one task; not checked with several tasks.

### Verification done
- `node node_modules/typescript/bin/tsc --noEmit` passes (re-run after the picker rewrite).
- Run in the browser (Expo web, localhost) against the live project, signed in as the demo user, task "PWA":
  - AC 6: the existing task showed "Unassigned".
  - AC 1: assigned to Demo User; the card showed "Assigned to Demo User" and it persisted after a page reload.
  - AC 3: chose "Unassigned"; the card showed "Unassigned" and the database confirmed no assignee.
  - AC 4: after assigning, the database row still had the same message, due date and completed state.
  - AC 5 (database part): a read-only-safe test (statement always errors, nothing saved) trying to assign a member of another household was rejected with Postgres error 23503 on `tasks_assignee_member_fkey`. The friendly message in the app was not seen in the UI.
- AC 2 (reassign) was not exercised: the demo household has one member, so there is nobody to reassign to.
- AC 7 (offline picker disabled, name still shown) not tested.
- Leaving the household clears assignments (Story_003): a rolled-back SQL test was declined by the user, so this is not verified.
- The task "PWA" was left unassigned, as found.

### Not done / to verify
- Types not regenerated from the live schema (edited by hand to match).
- The foreign key's behaviour (rejecting a non-member, clearing on leave) was confirmed from the constraint definition only, not by a test run against data.
- No automated tests added: the project has no unit test runner (decision), and the only Cypress spec covers login. Manual checks needed after the migration is applied:
  1. Assign, reassign and unassign a task; reload; the assignee persists (AC 1 to 3).
  2. Message, due date and completed state unchanged after assigning (AC 4).
  3. Pre-existing tasks show "Unassigned" (AC 6).
  4. Go offline: picker is disabled, the assignee name still shows (AC 7).
  5. Assign to a member, remove that member from the household in another session, then try to assign them: friendly message, task unchanged (AC 5).
  6. Check the picker menu is fully visible and not hidden behind the next task card (layout not checked in a running app).
- Sigrid check not run: there is no `.sigrid/profile.md` in the project and the Sigrid tool is not available in this session.

### Technical assumptions
- Postgres 17 on the project supports `ON DELETE SET NULL (column)` (needs 15 or later).
- Members with the same display name would share a menu key (the shared `Menu` keys items by label). Usernames are unique, but the "Household member" fallback is not.
- A snapshot saved before this change has no assignee fields; the card treats a missing `assignedToName` as unassigned.
