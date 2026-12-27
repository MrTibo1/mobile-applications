# ADR003: Keep stock rules in Postgres, with two functions for multi-step changes

Status: Proposed (the migration needs user approval before it is applied). Work item: `stock-management`.

## Context
- Two members changing the same quantity must both count (analysis section 4).
- Moving a bought item to stock changes two tables, and both changes happen or neither does (BR-STOCK-014).
- Stock must disappear with the household (BR-STOCK-012), and deleting a location must keep its items (BR-STOCK-005).
- The app talks to Supabase directly. A client-side "read, add, write" loses updates, and two client calls can half-fail.

## Decision
1. **Constraints for the invariants:** a check for `quantity >= 0`, a unique `(household_id, barcode)`, and a composite foreign key for the location with `ON DELETE SET NULL (location_id)`, the same technique as ADR001.
2. **`ON DELETE CASCADE` from `households`** to both new tables. `leave_household` already deletes the household row when the last member leaves, so it needs no change.
3. **Two `SECURITY INVOKER` functions:** `adjust_stock_quantity` and `move_shopping_item_to_stock`. They run with the caller's rights, so row-level security still decides access. All other reads and writes are normal table calls.

## Alternatives
- **Client-side updates only:** simplest, but loses concurrent changes and can leave an item both on the list and in stock.
- **Editing `leave_household`:** works, but changes a live function other features depend on, for no gain over the cascade.
- **`SECURITY DEFINER` functions:** would bypass row-level security and need their own access checks.

## Consequences
- Existing household tables do not cascade, so the new tables differ from them. The migration comment says why.
- The app maps constraint errors to friendly messages, as it does for assignees.
