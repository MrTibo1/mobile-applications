# Stories: assigned-tasks

Sources: `analysis.md`, `.adf/architecture/architecture.md`, `ADR001`, `ADR002`. One delivery context (MVP, deadline 2027-01-01), so the hierarchy is flattened to Epic and Story. Layer tags come from the architecture: Persistency (Supabase), Business (task service and controller), Front-End (screens and components), Security (RLS / integrity).

## Epic: Task assignment

- **Purpose:** let a household member be named as responsible for a task, and see who is responsible.
- **Scope:** one assignee per task, optional, any member can assign (DEC-001 to DEC-003); online-only changes (DEC-006); assignee shown on the Tasks screen and counted in the due-soon summary (DEC-007, DEC-009).
- **Out of scope:** "my tasks" filter (DEC-005), repeating tasks, reminders, notifications, home-screen display, roles for assigning.
- **Source requirements:** README roadmap "To-do > Assigned tasks"; analysis CAP-001 to CAP-004, BR-ASSIGN-001 to BR-ASSIGN-008, INV-TASK-001.

---

### Story_001 — Set or clear the assignee of an existing task
- **Epic:** Task assignment · **Delivery Context:** MVP
- **Layer tags:** Persistency, Business, Front-End, Security
- **Dependencies:** None
- **Description:** As a household member, I want to choose which member a task is assigned to, or clear the assignment, so that everyone can see who is responsible for it.
- **Deliverables:**
  - Tasks can hold an optional assignee who must be a member of the same household; existing tasks stay unassigned (ADR001: new `assigned_to` column and the composite foreign key that also clears the assignee when that member leaves).
  - Each task on the Tasks screen shows "Assigned to <name>" or "Unassigned", also when offline from the cached copy (ADR002).
  - A picker on each task lists the household members plus "Unassigned"; choosing one saves it. Disabled while offline.
  - A friendly message when the chosen person is no longer in the household.
  - Generated database types refreshed; the migration is saved under `supabase/migrations/`.
- **Business Rules:** BR-ASSIGN-001 (at most one assignee), BR-ASSIGN-002 (any member may assign), BR-ASSIGN-003 (assignee must be a member), BR-ASSIGN-004 (assigning changes nothing else), BR-ASSIGN-006 (unassigned is valid), BR-ASSIGN-007 (assignee shown), INV-TASK-001.
- **Acceptance Criteria:**
  1. Given a household with members A and B and an unassigned task, when A picks B in the task's picker, then the task shows "Assigned to B" and still shows it after reloading the screen.
  2. Given a task assigned to B, when any member picks C, then the task shows "Assigned to C" and B is no longer shown.
  3. Given a task assigned to B, when a member picks "Unassigned", then the task shows "Unassigned".
  4. Assigning changes only the assignee: message, due date and completed state stay the same.
  5. The database rejects an assignee who is not a member of the task's household, and the app shows "That person is no longer in the household." without changing the task.
  6. Tasks that existed before the change show "Unassigned".
  7. While offline, the picker is disabled and the cached assignee name is still shown.
- **Test Scenarios:**
  - Happy: assign, reassign, unassign (AC 1 to 3).
  - Edge: task already completed can still be assigned; very long member name does not break the layout; household of one member.
  - Negative: assign to a user from another household (rejected by the database); picked member left just before saving (AC 5).
  - Authorization: a user outside the household cannot read or change the task (existing RLS, regression check).
  - Offline: picker disabled, assignee still visible (AC 7); a snapshot saved before this change shows "Unassigned".
- **Regression suite:** Yes.
- **Requirement traceability:** CAP-001, CAP-002, CAP-004, BR-ASSIGN-001 to -004, -006, -007, INV-TASK-001, DEC-001 to DEC-003, DEC-006.
- **Demo Scope:** assign a task to a flatmate and see their name appear on the card, then clear it.
- **Business Value:** makes responsibility visible, the core of the roadmap item.
- **Out of Scope:** assigning while creating a task (Story_002), the due-soon summary (Story_004).
- **Open Questions:** None. Needs the user's approval before the migration is applied to the live project (architecture risk R-1).

---

### Story_002 — Assign a member while creating a task
- **Epic:** Task assignment · **Delivery Context:** MVP
- **Layer tags:** Business, Front-End
- **Dependencies:** Story_001
- **Description:** As a household member, I want to pick an assignee when I add a task so that I do not have to open the task again to assign it.
- **Deliverables:** the new-task row offers the same member picker next to the due-date control; the created task carries the chosen assignee, or none.
- **Business Rules:** BR-ASSIGN-001, BR-ASSIGN-002, BR-ASSIGN-003, BR-ASSIGN-006.
- **Acceptance Criteria:**
  1. Given the new-task row, when I type a task, pick member B and confirm, then the new task appears assigned to B.
  2. Given the new-task row, when I add a task without picking anyone, then it appears as "Unassigned".
  3. The picker in the new-task row is disabled while offline, like the rest of the row.
  4. If the chosen member left before saving, the task is not created and the message from Story_001 is shown; the typed text is kept.
- **Test Scenarios:** happy (with and without assignee); negative (member left before saving, empty task text still rejected); offline (row disabled).
- **Regression suite:** Yes.
- **Requirement traceability:** CAP-001, BR-ASSIGN-001 to -003, -006.
- **Demo Scope:** add "Take out the trash" and assign it to a flatmate in one step.
- **Business Value:** saves a step when creating chores.
- **Out of Scope:** bulk assignment, default assignees.
- **Open Questions:** None.

---

### Story_003 — Leaving the household clears that member's assignments
- **Epic:** Task assignment · **Delivery Context:** MVP
- **Layer tags:** Persistency, Business
- **Dependencies:** Story_001
- **Description:** As a household member, I want tasks assigned to someone who leaves to become unassigned so that no task points to a person who is no longer in the household.
- **Deliverables:** verified behavior that leaving (as member or as owner) succeeds when the leaver has assigned tasks, that those tasks stay and become unassigned, and that the Tasks screen shows them as "Unassigned" after the next load. The rule itself is delivered by the foreign key in Story_001 (ADR001); this story proves it and fixes anything the checks reveal.
- **Business Rules:** BR-ASSIGN-005, INV-TASK-001, DEC-004.
- **Acceptance Criteria:**
  1. Given B has two assigned tasks, when B leaves, then leaving succeeds and both tasks still exist, unassigned, with their messages and due dates unchanged.
  2. Given the owner has assigned tasks, when the owner leaves and ownership moves, then their tasks become unassigned.
  3. Given B is the last member and confirms deleting the household, then the household and its tasks are deleted as before.
  4. Other members' assignments are not changed.
  5. A cleared task shows "Updated by Household member" (the leaver is no longer visible), not an error.
- **Test Scenarios:** member leaves with and without assigned tasks; owner leaves; last member deletes; two members assigned tasks and only one leaves.
- **Regression suite:** Yes.
- **Requirement traceability:** CAP-003, BR-ASSIGN-005, INV-TASK-001, DEC-004.
- **Demo Scope:** a flatmate leaves and their chores show up unassigned.
- **Business Value:** keeps data consistent and avoids blocking people from leaving.
- **Out of Scope:** reassigning to the owner, warnings before leaving, notifications.
- **Open Questions:** None. This story is thin on new code; it can be folded into Story_001's verification if time is short.

---

### Story_004 — Due-soon summary shows how many are assigned to me
- **Epic:** Task assignment · **Delivery Context:** MVP
- **Layer tags:** Front-End
- **Dependencies:** Story_001
- **Description:** As a household member, I want the due-soon summary to tell me how many of the due-soon tasks are assigned to me so that I know what I personally need to do soon.
- **Deliverables:** the summary shows a line "N assigned to you" under the existing due-soon line; N uses the same due-soon definition as the existing count (not completed, due today through the next 3 days), via one shared helper so both counts always agree.
- **Business Rules:** BR-ASSIGN-008 (DEC-009).
- **Acceptance Criteria:**
  1. Given three due-soon tasks, two assigned to me and one to another member, then the summary shows "3" as the due-soon count and "2 assigned to you".
  2. Completed tasks and tasks with no due date or a date beyond 3 days are not counted in either number.
  3. With no due-soon tasks assigned to me the line shows "0 assigned to you".
  4. The value updates after I assign a task to myself or complete one.
- **Test Scenarios:** happy (mixed assignees); boundaries (due today, due in 3 days, due in 4 days, overdue); completed task assigned to me; no assigned tasks; unassigned due-soon tasks.
- **Regression suite:** Yes (the existing due-soon count must stay the same).
- **Requirement traceability:** CAP-004, BR-ASSIGN-008, DEC-007, DEC-009.
- **Demo Scope:** assign two due-soon tasks to yourself and watch "2 assigned to you" appear.
- **Business Value:** turns the shared summary into a personal prompt.
- **Out of Scope:** per-person breakdown, assignee names in the summary, a filter.
- **Open Questions:** Whether overdue tasks (past due date) should count as due soon is not specified; the existing definition (today through 3 days) is reused unchanged.
