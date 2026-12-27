# Development summary: stock-management

All eight stories are coded on branch `stock-management`. The database migration was applied to the live Supabase project on 2026-12-27 with the user's approval. **No story has been tried in the app yet**, so they stay `Doing`.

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
- `tsc --noEmit` passes, and the production web export builds with all new pages.
- The migration applied without errors. Reading it back showed all constraints in place, row-level security on, and no access for visitors who are not signed in.
- The Android debug build succeeds with the camera package (`assembleDebug`, arm64-v8a only, 2026-12-27). The release build has not been repeated with it.
- Barcode and quantity parsing tried by hand: 12-digit codes, spaces, decimals with a comma, negative and empty input.

## Not checked
- The two database functions have not been called yet.
- Any screen in a running app, including Tasks and Shopping after the styling move.
- Camera scanning, which needs a real phone: once in the APK and once on the website.
- Leaving a household as the last member, with stock.
- Safari on iPhone may not scan: the camera package waits for a video state that WebKit may not reach. iOS is not a target (DEC-005); typing the number works.
- Sigrid: needs the customer and system name (`.sigrid/profile.md` does not exist).
