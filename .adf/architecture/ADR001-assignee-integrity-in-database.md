# ADR001: Enforce assignee integrity with a composite foreign key

Status: Proposed (needs user approval before the migration is applied). Work item: `assigned-tasks`.

## Context
- BR-ASSIGN-003 / INV-TASK-001: an assignee must be a current member of the task's household.
- BR-ASSIGN-005: when a member leaves, their tasks become unassigned.
- Live schema (analysis DEC-008): `household_members` has primary key `user_id`; task RLS only checks household membership; `leave_household` does not touch tasks; Postgres version is 17.

## Options
1. **Composite foreign key with `ON DELETE SET NULL (assigned_to)`** from `tasks (household_id, assigned_to)` to `household_members (household_id, user_id)`.
2. A `BEFORE INSERT/UPDATE` trigger on `tasks` that validates membership, plus a change to `leave_household` that clears assignments.
3. Check only in the app.

## Decision
Option 1.

## Rationale
- One declarative rule gives both the invariant and the cleanup. Postgres rejects a non-member assignee and clears `assigned_to` when the membership row is deleted, so `leave_household` needs no change.
- Option 2 spreads the rule over a trigger and a function and needs more tests for the same behaviour.
- Option 3 is bypassable by any client with the public anon key, so it cannot enforce an invariant.
- A null `assigned_to` skips the check (default `MATCH SIMPLE`), so unassigned tasks stay valid (BR-ASSIGN-006) and existing rows need no backfill.
- `ON DELETE SET NULL (column list)` needs Postgres 15 or later; the project runs 17.

## Consequences
- Needs a unique constraint on `household_members (household_id, user_id)` for the foreign key to reference. It is always satisfied because `user_id` is already the primary key.
- The set-null action runs the existing `BEFORE UPDATE` metadata trigger on `tasks`, so a cleared task shows the leaving user as "updated by" (name falls back to "Household member" because the leaver is no longer visible) and gets a new `updated_at`. Accepted.
- The last-member path in `leave_household` already deletes tasks before memberships, so it is unaffected.
- A violated rule surfaces as a foreign-key error from Postgres; the app maps it to a friendly message (AF-ASSIGN-001).
- RLS policies stay as they are: any household member may update tasks, so any member may assign (DEC-002).
