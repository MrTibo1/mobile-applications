# Analysis: assigned-tasks

Work item: `assigned-tasks` (roadmap: To-do > Assigned tasks). Template: `.adf/templates/analysis_template_v1.0.md`, condensed to the sections that apply. Deadline: final app submission 2027-01-01.

## 1. Purpose & Scope

### 1.1 Purpose
Household tasks are currently a shared list with no owner. Members cannot see who is responsible for a chore. This work lets a task be assigned to one household member so responsibility is visible.

### 1.2 Business Objective
Make chores accountable: each task can name the member who should do it, which is the "Assigned tasks" item on the README roadmap.

### 1.3 In Scope
- Assigning a task to one member of the task's household, when creating it or later.
- Changing or removing the assignee on an existing task.
- Showing the assignee on each task.
- Existing tasks remain valid and unassigned.
- Clearing the assignee when the assigned member leaves the household.

### 1.4 Out of Scope
- Repeating tasks, reminders, notifications (separate roadmap items).
- Assigning to several members (decided: one assignee, DEC-001).
- Role-based restrictions on assigning (decided: any member, DEC-002).
- Stock management, payments, shopping lists.

### 1.5 Actors & Stakeholders
| Actor | Description |
| --- | --- |
| `MEMBER` | Any member of a household. Creates tasks, assigns them, and may be an assignee. |
| `OWNER` | Household owner. Has the same assignment rights as any other member (DEC-002). |
| Assignee | The member a task is assigned to. |

### 1.6 Assumptions
None adopted. Unresolved points are open questions in section 6.

### 1.7 Constraints
- Offline behaviour exists today: tasks are cached per user and mutations are disabled while offline (`disabled={!isOnline ...}` in `app/(app)/tasks.tsx`). Assignment is a task change, so it follows the current online-only rule unless OQ-002 changes it.
- Course deadline 2027-01-01.

### 1.8 Dependencies
- Household membership data (`household_members`, `profiles`) for the list of assignable members.
- Existing leave-household behaviour (`leave_household`), which must clear assignments (BR-ASSIGN-005). Today it does not touch tasks (DEC-008).
- Existing task access rules require household membership only; they do not check assignees, so INV-TASK-001 is not enforced yet (DEC-008).

### 1.9 Source Material
`README.md` roadmap, `.adf/project-context.md`, `src/services/taskService.ts`, `src/services/householdService.ts`, `app/(app)/tasks.tsx`, `src/hooks/useTasksController.ts`, and user decisions DEC-001 to DEC-004.

## 2. Domain Model

### 2.1 Overview
```text
Household 1 --- 0..n Task
Household 1 --- 1..n Member
Member    0..1 --- 0..n Task   (assignee)
```

### 2.2 Entities

#### Task (existing, extended)
Represents a shared household chore.

| Attribute | Type | Required | Default | Constraints | Functional Meaning |
| --- | --- | ---: | --- | --- | --- |
| `message` | String | Yes | — | Non-empty after trimming | What has to be done |
| `deadline` | Date | No | — | Valid calendar date | Due date |
| `isCompleted` | Boolean | Yes | false | — | Whether the chore is done |
| `assignee` (new) | Member reference | No | none | Must be a member of the task's household | The member responsible for the task |

Relationships: belongs to exactly one Household; assignee is 0..1 Member of that household.

Invariants:
- INV-TASK-001: A task's assignee, when present, is a current member of the task's household.

Lifecycle of assignment: `UNASSIGNED ⇄ ASSIGNED(member)`; reassigning replaces the assignee; the assignee is cleared when that member leaves (BR-ASSIGN-005).

## 3. Functional Capabilities

### 3.1 AssignTask (CAP-001)
- **Objective:** set or change the assignee of a task.
- **Trigger:** a member chooses an assignee while creating a task or on an existing task.
- **Authorization:** `MEMBER` yes, `OWNER` yes (any member of the household, DEC-002).
- **Preconditions:** the actor is a member of the household; the task belongs to that household; the chosen assignee is a member of that household.
- **Flow:** 1. The member opens a task or the new-task row. 2. The system offers the household's current members. 3. The member picks one. 4. The task shows that member as assignee.
- **Alternative flows:**
  - AF-ASSIGN-001: Assignee no longer a member at save time. The change is rejected and the member is told the person is no longer in the household.
  - AF-ASSIGN-002: Device offline. Assignment is not possible while offline (see Constraints; OQ-002).
- **Business rules:**
  - BR-ASSIGN-001: A task has at most one assignee (DEC-001).
  - BR-ASSIGN-002: Any household member may assign or reassign any task in the household (DEC-002).
  - BR-ASSIGN-003: Only current members of the task's household can be assignees (INV-TASK-001).
  - BR-ASSIGN-004: Assigning does not change the task's message, deadline or completed state.
- **Postconditions:** the task has the chosen assignee; other tasks are unchanged.

### 3.2 UnassignTask (CAP-002)
- **Objective:** remove the assignee from a task.
- **Authorization:** any household member (DEC-002).
- **Rules:** BR-ASSIGN-006: a task may be unassigned; tasks without an assignee are valid (DEC-003). Existing tasks start unassigned.
- **Postcondition:** the task shows no assignee.

### 3.3 ClearAssignmentsOnLeave (CAP-003)
- **Trigger:** a member leaves the household.
- **Rule:** BR-ASSIGN-005: tasks assigned to the leaving member become unassigned and are otherwise kept (DEC-004).
- **Postcondition:** no task references a person who is not a household member (INV-TASK-001).

### 3.4 ViewTaskAssignee (CAP-004)
- **Objective:** members see who each task is assigned to.
- **Rule:** BR-ASSIGN-007: each task shows its assignee's display name, or shows that it is unassigned.
- **Authorization:** any household member can see assignees of their household's tasks.

## 4. Validation & Error Behaviour
- Invalid or non-member assignee: BUSINESS_RULE_VIOLATION, no change to the task.
- Task not found or not in the household: NOT_FOUND.
- Actor not a member: AUTHORIZATION_ERROR.
- Failed saves must leave the previous assignee unchanged (all-or-nothing).

## 5. Security & Data Protection
- Authentication required for all capabilities (existing sign-in).
- Authorization: household membership is the boundary (DEC-002). Data isolation between households is enforced in Supabase and cannot be verified from the repo (`supabase/migrations/` is empty); see OQ-004.
- Sensitive data: assignee display name only (already shown as `updatedByName`).
- Audit: the existing `updated_by` and `updated_at` already record who last changed a task; no extra audit requirement stated.

## 6. Open Questions & Decisions

| ID | Question / Decision | Status | Decision / Answer | Owner |
| --- | --- | --- | --- | --- |
| DEC-001 | Number of assignees per task | RESOLVED | One assignee at most | User |
| DEC-002 | Who may assign or reassign | RESOLVED | Any household member | User |
| DEC-003 | Can a task stay unassigned | RESOLVED | Yes, assignment is optional | User |
| DEC-004 | Assignee leaves the household | RESOLVED | Their tasks become unassigned | User |
| OQ-001 | Is a "my tasks" filter or view required, or only showing the assignee on each task? | RESOLVED | Show the assignee only; no filter (DEC-005) | User |
| OQ-002 | May assignment be changed while offline, or online only like other task edits? | RESOLVED | Online only (DEC-006) | User |
| OQ-003 | Should the assignee be shown on the home/overview screen or "due soon" summary too? | RESOLVED | Task list and the due-soon summary (DEC-007) | User |
| OQ-004 | Which RLS policies exist on `tasks` and `household_members`, and can the schema be changed (new assignee column, leave-household change)? | RESOLVED | Read from the live Supabase project (DEC-008). The schema can be changed through the connected Supabase project; changes need the user's approval before they are applied | User |
| DEC-008 | Existing data-access facts (live project, read-only inspection) | RESOLVED | 1) `tasks` has RLS on; columns: id, updated_at, household_id, message, deadline, updated_by, is_completed; no assignee column. 2) Policies on `tasks` (select, insert, update, delete) all use `is_household_member(household_id)`; update and insert also require `updated_by = auth.uid()`. Nothing checks an assignee. 3) `household_members` has a primary key on `user_id`, so a user belongs to at most one household. 4) `leave_household` removes the membership (and deletes all household data when the last member leaves) but does not touch tasks. 5) `tasks` has BEFORE INSERT and BEFORE UPDATE metadata triggers. 6) Profile names come from `profiles.username` | Supabase inspection |
| DEC-005 | "My tasks" filter | RESOLVED | Out of scope; only display the assignee | User |
| DEC-006 | Offline assignment | RESOLVED | Online only, like other task edits | User |
| DEC-007 | Where the assignee appears | RESOLVED | Tasks screen and the due-soon summary; not the home screen | User |
| DEC-009 | What the due-soon summary shows about assignees | RESOLVED | "N assigned to you": the number of due-soon, incomplete tasks assigned to the signed-in member (BR-ASSIGN-008) | User |
| BR-ASSIGN-008 | Due-soon summary rule | RESOLVED | The summary shows how many of the due-soon tasks are assigned to the viewing member, using the same due-soon definition as the existing count | Analysis |

## 7. Traceability
| Analysis ID | Source Requirement | Related Architecture | Related Epic / Story | Related Test |
| --- | --- | --- | --- | --- |
| CAP-001, CAP-002 | README roadmap: To-do > Assigned tasks | — | — | — |
| CAP-003, BR-ASSIGN-005 | DEC-004 | — | — | — |
| CAP-004, BR-ASSIGN-007 | README roadmap | — | — | — |
| INV-TASK-001 | DEC-002 | — | — | — |
