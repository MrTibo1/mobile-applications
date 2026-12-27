# Analysis: stock-management

Work item: `stock-management` (roadmap: Stock management, Barcode scanning, and Shopping lists > Link to stock items). Template: `.adf/templates/analysis_template_v1.0.md`, condensed to the sections that apply. Deadline: final app submission 2027-01-01.

## 1. Purpose & Scope

### 1.1 Purpose
Households cannot see what they have at home. This work adds a shared stock list that members keep up to date by hand or by scanning barcodes, and connects it to the existing shopping lists.

### 1.2 Business Objective
Know what is in the house, what is running low, and what to buy, without retyping the same products. Covers three README roadmap items.

### 1.3 In Scope
- Viewing, creating, editing and deleting stock items.
- Storage locations managed by the household.
- Minimum quantity, with low and out-of-stock marking.
- Barcode scanning by camera on Android and web, plus typing the number.
- Adding a stock item to a shopping list, and moving a checked shopping item into stock.

### 1.4 Out of Scope
- Expiry dates (not selected, DEC-001).
- External product databases (DEC-002).
- Automatic restocking or automatic stock updates (DEC-004).
- Unit conversion, prices, photos, stock history, notifications, receipt scanning.
- Camera scanning on iOS is not a target (DEC-005).

### 1.5 Actors
| Actor | Description |
| --- | --- |
| `MEMBER` | Any household member, including the owner. Views and maintains stock and locations. |

### 1.6 Assumptions
None adopted. All questions are resolved in section 7.

### 1.7 Constraints
- Existing app behaviour: edits need a connection, and saved data can be viewed offline. Stock follows this unless decided otherwise.
- `leave_household` deletes household data explicitly when the last member leaves. It must also cover stock and locations, or that deletion can fail (BR-STOCK-012).
- Camera use needs the user's permission. In browsers it also needs a secure (https or localhost) page.
- Course deadline 2027-01-01.

### 1.8 Dependencies
Household membership, shopping lists and shopping list items, `leave_household`.

### 1.9 Source Material
`README.md` roadmap, `.adf/project-context.md`, `src/services/shoppingService.ts`, `src/services/itemService.ts` (stub only), `app/(app)/shopping/[id].tsx`, the live `leave_household` definition (read 2026-12-23), and user decisions DEC-001 to DEC-008.

## 2. Domain Model

```text
Household       1 --- 0..n StorageLocation
Household       1 --- 0..n StockItem
StorageLocation 0..1 --- 0..n StockItem
```

### StorageLocation
A named place in the home where stock is kept.

| Attribute | Type | Required | Constraints | Meaning |
| --- | --- | ---: | --- | --- |
| `name` | String | Yes | Not blank | What members call the place |

### StockItem
A product the household keeps, including when it has run out.

| Attribute | Type | Required | Default | Constraints | Meaning |
| --- | --- | ---: | --- | --- | --- |
| `name` | String | Yes | - | Not blank | Product name, typed by a member |
| `quantity` | Decimal | Yes | 1 (OQ-005) | Zero or more | How much is left |
| `unit` | String | No | none | Free text | For example pcs, g, jar |
| `minimumQuantity` | Decimal | No | none | Zero or more | Level below which the item is low |
| `barcode` | String | No | none | Unique within the household | Number on the packaging |
| `location` | StorageLocation | No | none | Same household | Where it is kept |

Stock level is derived, not stored:
```text
OUT_OF_STOCK  quantity = 0
LOW           quantity > 0 and quantity < minimumQuantity
IN_STOCK      otherwise
```

Invariants:
- INV-STOCK-001: quantity is never negative.
- INV-STOCK-002: a barcode identifies at most one stock item in a household.
- INV-STOCK-003: an item's location belongs to the same household as the item.

## 3. Functional Capabilities

All capabilities are allowed for any `MEMBER` of the household, and for nobody else.

### 3.1 ViewStock (CAP-001)
Members see the household's items grouped by location, with quantity, unit and stock level.
- BR-STOCK-001: items without a location are shown in their own group.
- BR-STOCK-002: low and out-of-stock items are visibly marked.

### 3.2 ManageStockItem (CAP-002)
Members create, edit and delete items, and raise or lower the quantity.
- BR-STOCK-003: name is mandatory; all other fields except quantity are optional.
- BR-STOCK-004: an item that reaches zero stays, marked out of stock, until a member deletes it (DEC-008).
- AF-STOCK-001: removing more than is left is refused and nothing changes.
- AF-STOCK-002: saving a barcode already used by another item is refused, naming that item.

### 3.3 ManageStorageLocations (CAP-003)
Members add, rename and delete the household's locations (DEC-006).
- BR-STOCK-005: deleting a location never deletes stock items. Its items stay, without a location (OQ-001).

### 3.4 ScanBarcode (CAP-004)
1. The member opens the scanner and points the camera at a barcode, or types the number.
2. If the barcode is known in this household, the item is shown with a choice to add or use a quantity (DEC-003).
3. If it is unknown, the new-item form opens with the barcode filled in, and the member types the name (DEC-002).
- BR-STOCK-006: a scan alone never changes a quantity; the member confirms add or use.
- BR-STOCK-007: barcodes are not sent to any outside service.
- BR-STOCK-008: one scan is handled once, even while the camera keeps seeing the barcode.
- AF-STOCK-003: camera refused, missing or unsupported. The member is told and can type the number.

### 3.5 AddStockItemToShoppingList (CAP-005)
From a stock item, the member picks a shopping list, and the item's name is added to it.
- BR-STOCK-009: this does not change the stock quantity.
- AF-STOCK-004: no shopping list exists. The member is told to create one first.

### 3.6 MoveShoppingItemToStock (CAP-006)
From a checked shopping item, the member taps to put it into stock and confirms the quantity.
- BR-STOCK-010: only checked shopping items offer this.
- BR-STOCK-011: nothing moves without the member's tap (DEC-004).
- BR-STOCK-013: if a stock item has the same name, ignoring case, the quantity is added to it; otherwise a new item is created (OQ-002).
- BR-STOCK-014: the shopping item is removed from its list in the same step (OQ-003). Both changes happen, or neither does.

### 3.7 Household deletion
- BR-STOCK-012: when the last member leaves and confirms, stock items and locations are deleted with the household.

## 4. Validation & Error Behaviour
- Invalid input names the field and saves nothing.
- Two members changing the same quantity at the same time must both count; neither change may be lost.
- A failed save leaves the previous values in place.

## 5. Security & Data Protection
- Sign-in is required. Only household members can read or change its stock and locations.
- Camera images are used only to read the barcode, and are not stored or sent.

## 6. Non-Functional Requirements
- NFR-COMPAT-001: camera scanning works in the Android app and in the deployed website on a phone browser.
- NFR-ACC-001: everything the scanner does can also be done by typing the barcode number.

## 7. Open Questions & Decisions

| ID | Question / Decision | Status | Answer | Owner |
| --- | --- | --- | --- | --- |
| DEC-001 | Fields beyond name, quantity and barcode | RESOLVED | Location, minimum quantity, unit. No expiry date | User |
| DEC-002 | Name for an unknown barcode | RESOLVED | Always typed; no outside lookup | User |
| DEC-003 | Scanning a known barcode | RESOLVED | Ask add or use | User |
| DEC-004 | Shopping link | RESOLVED | Button in both directions, nothing automatic | User |
| DEC-005 | Scanning platforms | RESOLVED | Android and web, with typing as fallback | User |
| DEC-006 | Locations | RESOLVED | The household's own list | User |
| DEC-007 | Units | RESOLVED | Free text | User |
| DEC-008 | Quantity reaches zero | RESOLVED | Keep, marked out of stock | User |
| OQ-001 | What happens to items when their location is deleted? | RESOLVED | They stay, without a location | User |
| OQ-002 | When moving a shopping item to stock, how is an existing stock item recognised? | RESOLVED | Same name ignoring case adds to that item; otherwise a new item is created | User |
| OQ-003 | What happens to the shopping item after it is moved to stock? | RESOLVED | It is removed from the shopping list, so it cannot be added twice | User |
| OQ-004 | Do new households start with some locations? | RESOLVED | No, the list starts empty | User |
| OQ-005 | What quantity does a new item start with? | RESOLVED | 1, editable before saving | User |

## 8. Traceability
| Analysis ID | Source |
| --- | --- |
| CAP-001 to CAP-003 | README: Stock management; DEC-001, DEC-006 to DEC-008 |
| CAP-004 | README: Barcode scanning; DEC-002, DEC-003, DEC-005 |
| CAP-005, CAP-006 | README: Shopping lists > Link to stock items; DEC-004 |
| BR-STOCK-012 | Existing `leave_household` behaviour |
