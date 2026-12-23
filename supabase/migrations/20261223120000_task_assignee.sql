-- Story_001 (assigned-tasks), ADR001: optional assignee on a task.
--
-- A task may be assigned to one member of its own household (BR-ASSIGN-001, -003, INV-TASK-001).
-- The composite foreign key enforces membership declaratively. A null assigned_to skips the check,
-- so unassigned tasks stay valid and existing rows need no backfill (BR-ASSIGN-006).
--
-- ON DELETE SET NULL (assigned_to) clears only the assignee when the member's household_members row
-- is deleted. leave_household therefore needs no change: a leaving member's tasks stay and become
-- unassigned (BR-ASSIGN-005, DEC-004). The column list form requires Postgres 15 or later.
--
-- Rollback:
--   alter table public.tasks drop constraint tasks_assignee_member_fkey;
--   alter table public.tasks drop column assigned_to;
--   alter table public.household_members drop constraint household_members_household_user_key;

alter table public.household_members
  add constraint household_members_household_user_key unique (household_id, user_id);

alter table public.tasks
  add column assigned_to uuid;

alter table public.tasks
  add constraint tasks_assignee_member_fkey
  foreign key (household_id, assigned_to)
  references public.household_members (household_id, user_id)
  on delete set null (assigned_to);
