# Architecture: assigned-tasks

Inputs: `.adf/project-context.md`, `.adf/work-items/assigned-tasks/analysis.md`. ADRs: `ADR001`, `ADR002` in this folder. No requirements added beyond the analysis.

## 1. Direction
Add one nullable column `assigned_to` to `tasks`, enforce its integrity in Postgres (ADR001), extend the existing task service, controller and card to read and write it, and show the assignee on the Tasks screen and in the due-soon summary. No new libraries, services or screens.

## 2. Current structure (relevant parts)
```text
app/(app)/tasks.tsx
   -> src/hooks/useTasksController.ts      (loads tasks, offline cache, mutations)
        -> src/services/taskService.ts      (Supabase `tasks`, `profiles`)
        -> src/services/householdService.ts (getHouseholdMembers)
        -> src/services/offlineCache.ts     (AsyncStorage snapshots)
   -> src/components/household/HouseholdTaskCard.tsx
   -> src/components/tasks/TaskDueSoonSummary.tsx
Supabase: tasks, household_members, profiles (RLS on; policies use is_household_member)
```

## 3. Changes by component

### 3.1 Database (Supabase, needs user approval to apply)
Migration (also saved as a file under `supabase/migrations/`, which is empty today):
```sql
alter table public.household_members
  add constraint household_members_household_user_key unique (household_id, user_id);

alter table public.tasks add column assigned_to uuid;

alter table public.tasks
  add constraint tasks_assignee_member_fkey
  foreign key (household_id, assigned_to)
  references public.household_members (household_id, user_id)
  on delete set null (assigned_to);
```
- No RLS change: existing task policies already allow any household member to update tasks (DEC-002).
- No change to `leave_household` (ADR001).
- Existing rows get `assigned_to = null`.
- After applying, regenerate `src/services/database.types.ts`.

### 3.2 `src/services/taskService.ts`
- `TaskRow` gains `assigned_to: string | null`; select list gains `assigned_to`.
- `HouseholdTask` gains `assignedTo: string | null` and `assignedToName: string | null`.
- Rename `getUpdaterNames` to `getProfileNames`; call it with the union of `updated_by` and `assigned_to` ids (ADR002).
- `createTask(householdId, userId, message, deadline, assignedTo?)` passes `assigned_to` (null when omitted).
- New `setTaskAssignee(householdId, taskId, userId, assigneeId | null)`, same shape as `updateTaskDeadline`.
- Map the foreign-key error `tasks_assignee_member_fkey` to "That person is no longer in the household." (AF-ASSIGN-001).

### 3.3 `src/hooks/useTasksController.ts`
- Load household members (reuse `getHouseholdMembers`) when online, expose `members`.
- New `handleAssigneeChange(task, assigneeId | null)`, following `handleUpdateTaskDeadline`: per-task pending flag, optimistic-free reload, error message on failure, disabled while offline (DEC-006).
- New-task draft carries an optional assignee, passed to `createTask`.
- Cached snapshot already stores the mapped tasks, so the assignee name works offline; tolerate snapshots saved before this change (missing field means unassigned, ADR002).

### 3.4 UI components
- New `src/components/tasks/TaskAssigneePicker.tsx`: compact control listing household members plus an "Unassigned" choice, built from existing primitives (`Menu`, `Text`, `Avatar`). Props: `members`, `value`, `disabled`, `onChange`.
- `HouseholdTaskCard`: new props `members` and `onAssigneeChange`; shows the picker next to the due-date control and the assignee name ("Assigned to X" or "Unassigned") under the title (BR-ASSIGN-007).
- `NewListEntryRow` trailing accessory in `tasks.tsx`: add the picker next to the date picker for new tasks.
- `TaskDueSoonSummary`: new prop `currentUserId`. Below the existing "Today through the next 3 days" line, show "N assigned to you", where N counts due-soon tasks (same filter as the existing count) whose `assignedTo` equals `currentUserId`. Extract the due-soon filter into one shared helper so both counts use the same rule (OQ-005 resolved, DEC-009). `tasks.tsx` passes `user.id`.
- Keep `tasks.tsx` as composition only; no new logic in the screen.

### 3.5 Offline and errors
Online only for assignment (DEC-006): picker disabled when `!isOnline`, matching existing task controls. Failed saves leave the previous assignee (all-or-nothing, section 4 of the analysis).

## 4. Security
- Access control stays household-scoped through existing RLS; the foreign key adds integrity, not a new permission.
- Only the public anon key is used client-side, unchanged.
- No secrets or credentials stored in these files.

## 5. Build order (deadline 2027-01-01)
1. Approve and apply the migration (also commit the SQL file); regenerate types.
2. Service changes (3.2).
3. Controller changes (3.3).
4. Picker, card, new-task row (3.4), then the due-soon summary once R-2 is settled.
5. Cypress or manual check of the flows below.

Smoke checks: assign, reassign, unassign, create with assignee, assignee leaves the household (task becomes unassigned), picker disabled offline, assignee visible offline.

## 6. Risks and open points
| ID | Risk / question | Impact | Proposed handling |
| --- | --- | --- | --- |
| R-1 | The migration changes the live Supabase project (no staging seen) | Wrong change affects the deployed app | Apply only after user approval; additive and reversible (drop constraint and column) |
| R-2 | DEC-007 says the assignee appears in the due-soon summary, but that component showed only a count | Unclear what to display | Resolved: show "N assigned to you" (DEC-009) |
| R-3 | `leave_household` clears assignments by side effect of the foreign key, not by visible code | Future reader may not notice | Document in ADR001 and in the migration file comment |
| R-4 | No test coverage beyond one Cypress login spec | Regressions in task flows | Manual smoke checks (section 5); optionally one Cypress spec if time allows |
| R-5 | `supabase/migrations/` is empty, so the schema is not reproducible from the repo | Hard to rebuild the database | Commit this migration file; consider exporting the full schema later (out of scope) |
| R-6 | Diagrams: no drawio C4 file was produced; the structure in section 2 is a text diagram | Less visual | Kept small because the change touches one existing layer chain |

## 7. Decisions since the first draft
- **DEC-009 (resolves OQ-005)**: the due-soon summary shows "N assigned to you", counting due-soon, incomplete tasks assigned to the signed-in user. This is a count for the current user, not a filter or a per-person breakdown.

## Other work items
- `stock-management`: see `architecture-stock-management.md` (ADR003, ADR004).
