# Development summary: stock-management

All eight stories are coded on branch `stock-management`. The database migration was applied to the live Supabase project on 2026-12-27 with the user's approval. All stories were then tried in the web app on 2026-12-27; see below.

## What was built
| Story | Where |
| --- | --- |
| 005 add and list | `supabase/migrations/20261227120000_stock_management.sql`, `src/services/stockService.ts`, `src/hooks/useStockController.ts`, `app/(app)/stock.tsx`, `stock/new.tsx`, `src/components/stock/StockItemForm.tsx`, `StockList.tsx` |
| 006 change, edit, delete | `QuantityAdjuster.tsx`, `StockItemRow.tsx`, `src/hooks/useStockItemController.ts`, `app/(app)/stock/[id].tsx` |
| 007 locations | `src/services/storageLocationService.ts`, `LocationPicker.tsx`, `NewLocationForm.tsx` |
| 008 barcode number | `src/utils/barcode.ts`, `src/hooks/useBarcodeController.ts`, `app/(app)/stock/scan.tsx`, `BarcodeNumberForm.tsx`, `ScannedItemPanel.tsx` |
| 009 camera | `expo-camera`, `BarcodeCamera.tsx`, camera settings in `app.json` |
| 010 to shopping list | `src/hooks/useAddToShoppingList.ts`, `AddToShoppingList.tsx` |
| 011 to stock | `src/hooks/useMoveToStock.ts`, `src/components/shopping/MoveToStockDialog.tsx` |
| 012 manage locations | `src/hooks/useStorageLocationsController.ts`, `LocationRow.tsx`, `app/(app)/stock/locations.tsx` |

## Technical notes
- An edited item's quantity is only saved when it was changed in the form, so editing a name cannot undo another member's change.
- `useOnlineAction` is the shared way to run a change: online only, one at a time, with a message on failure.
- Page styling moved into components (`PageHeading`, `MutedText`, `BackButton`, `NewTaskAssignee`). `ConfirmDialog` now also serves "Delete completed" on Tasks.
- Browsers without their own barcode detector download the decoder from the jsDelivr CDN. No barcode or image is sent.

## Checked
Tried in the web app against the live project, signed in as the demo user, after the refactor (branch `refactor`):
- **005:** item saved with a decimal comma; empty name, negative quantity and a barcode already in use refused with a message naming the field or item; low and out-of-stock marks; list readable offline with changes disabled.
- **006:** add, use, use everything (stays as out of stock), using too much refused, renaming an item.
- **007 and 012:** items grouped by location; location added and renamed; empty name refused; delete asks first and says items are kept.
- **008:** 12 and 13-digit spelling find the same item; letters refused; an unknown code opens the new-item form with the code filled in.
- **009:** only the refused-camera message and the typing fallback.
- **010 and 011:** item added to a list; checked item moved into stock, added to the item with the same name ignoring capitals; new name creates a new item; zero refused.
- Deleting items works; deleting a location kept its item, shown under "No location".
- Phone width (375 px) has no sideways scrolling.
- `tsc --noEmit`, the web export and the Android debug build pass.

## Not checked
- Camera scanning in a phone browser on the website. In the Android app it was tested on a real phone on 2026-12-28 and works.

- Two members changing or moving the same item at once.
- Leaving a household as the last member, with stock.
- Safari on iPhone may not scan (iOS is not a target, DEC-005); typing the number works.
- Sigrid: needs the customer and system name (`.sigrid/profile.md` does not exist).
