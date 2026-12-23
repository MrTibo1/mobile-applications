# ADR002: Resolve the assignee name in the task service, follow the existing pattern

Status: Proposed. Work item: `assigned-tasks`.

## Context
`taskService.getTasks` already resolves `updated_by` ids to display names with one extra `profiles` query (`getUpdaterNames`) and caches the mapped tasks offline. Profiles of household members are readable under the existing RLS policy.

## Options
1. Extend the existing lookup to cover both `updated_by` and `assigned_to` ids and put `assignedTo` and `assignedToName` on `HouseholdTask`.
2. Join `profiles` in the tasks query.
3. Resolve the name in the UI from the members list.

## Decision
Option 1.

## Rationale
- Smallest change, same pattern, still one extra query per load.
- The name is stored in the offline cache snapshot with the task, so the assignee still shows offline (DEC-006 only blocks changing it offline).
- Option 3 would break the offline display, because the members list is not cached.
- Option 2 changes the query shape and the generated types for no gain.

## Consequences
- Rename `getUpdaterNames` to a neutral name (`getProfileNames`) since it no longer returns only updaters.
- Assignee name fallback is "Household member", same as updaters.
- Old cached snapshots have no `assignedTo` field; readers treat a missing value as unassigned.
