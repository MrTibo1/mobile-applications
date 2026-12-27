# Stories: stock-management

Sources: `analysis.md`, `.adf/architecture/architecture-stock-management.md`, `ADR003`, `ADR004`. One delivery context (MVP, deadline 2027-01-01). Story numbers continue from `assigned-tasks`.

**Applies to every story**
- Only members of the household can see or change its stock (analysis section 5).
- Changes need a connection; controls are disabled offline. The saved stock list stays readable.
- A failed save changes nothing and shows a message.

---

## Epic A: Household stock

- **Purpose:** a shared, current list of what is in the house.
- **Scope:** items, quantities, stock levels, locations.
- **Source requirements:** README "Stock management"; CAP-001, CAP-002, CAP-003.

### Story_005 - Add stock items and see them in a list
- **Epic:** A · **Context:** MVP · **Layers:** Persistency, Business, Front-End, Security
- **Dependencies:** None. The migration needs the user's approval before it is applied.
- **Description:** As a household member, I want to add products to a shared stock list so that everyone can see what we have.
- **Deliverables:** a Stock tab with the list; a form for a new item with name, quantity, unit, minimum quantity and barcode; the database migration for the whole work item; the list readable offline.
- **Business Rules:** BR-STOCK-002, BR-STOCK-003, BR-STOCK-012, INV-STOCK-001, INV-STOCK-002, AF-STOCK-002, OQ-005.
- **Acceptance Criteria:**
  1. Given the new-item form, then quantity starts at 1 and can be changed before saving.
  2. When I save an item with only a name, then it appears in the list for every member of my household.
  3. An empty name, a negative quantity or a negative minimum is refused, and the message names the field.
  4. A decimal quantity such as 0.5 is accepted, and the unit is shown exactly as typed.
  5. An item with quantity 0 is marked out of stock. An item above 0 but below its minimum is marked low. An item exactly at its minimum is not marked.
  6. A barcode already used in my household is refused, and the message names the item that has it.
  7. A member of another household cannot see or change the item.
  8. Offline, the last loaded list is shown and adding is disabled.
  9. When the last member leaves and confirms, the household's stock is deleted with it. The warning shown beforehand mentions stock.
- **Test Scenarios:** name only; all fields; decimals; boundary at the minimum; duplicate barcode; same barcode in two households; offline; last member leaves.
- **Regression suite:** Yes, including leaving a household.
- **Traceability:** CAP-001, CAP-002, section 3.7.
- **Demo Scope:** add "Milk, 2, l" and see it in the list.
- **Business Value:** the basis for everything else in this work item.
- **Out of Scope:** locations (Story_007), editing (Story_006), scanning.

### Story_006 - Change quantities, edit and delete items
- **Epic:** A · **Context:** MVP · **Layers:** Persistency, Business, Front-End
- **Dependencies:** Story_005
- **Description:** As a household member, I want to add to, use up, correct or remove an item so that the list matches what is really there.
- **Deliverables:** add and use controls on an item; an edit screen; delete with a confirmation.
- **Business Rules:** BR-STOCK-004, AF-STOCK-001, AF-STOCK-002, INV-STOCK-001.
- **Acceptance Criteria:**
  1. When I add 3 to an item with 2, then it shows 5. When I use 1, then it shows 4.
  2. Using more than is left is refused, and the quantity stays the same.
  3. When the quantity reaches 0, the item stays in the list, marked out of stock, with its barcode and settings.
  4. When two members each add 1 to an item with 2 at the same time, then it ends at 4.
  5. I can change every field of an item, with the same checks as when adding it.
  6. Deleting asks for confirmation first; cancelling keeps the item.
- **Test Scenarios:** add; use; use exactly all; use too much; two members at once; change the barcode to one already used; cancel and confirm delete.
- **Regression suite:** Yes.
- **Traceability:** CAP-002, analysis section 4.
- **Demo Scope:** use the last of something and see it marked out of stock.
- **Business Value:** keeps the list trustworthy.
- **Out of Scope:** history of changes.

### Story_007 - Group stock by storage location
- **Epic:** A · **Context:** MVP · **Layers:** Persistency, Business, Front-End
- **Dependencies:** Story_006
- **Description:** As a household member, I want to say where an item is kept so that I can find it and check one place at a time.
- **Deliverables:** adding a location; choosing a location on the new and edit forms; the stock list grouped by location.
- **Business Rules:** BR-STOCK-001, INV-STOCK-003, OQ-004.
- **Acceptance Criteria:**
  1. A new household has no locations, and items can be added without one.
  2. When I add the location "Fridge", then every member can choose it for an item.
  3. The list shows items under their location, and items without one in their own group.
  4. An empty location name is refused.
  5. A location of another household cannot be used.
- **Test Scenarios:** no locations; several locations; item without a location; empty name; clear an item's location.
- **Regression suite:** Yes.
- **Traceability:** CAP-001, CAP-003.
- **Demo Scope:** add "Fridge" and move milk into it.
- **Business Value:** makes a long list usable.
- **Out of Scope:** renaming and deleting locations (Story_012).

### Story_012 - Rename and delete storage locations
- **Epic:** A · **Context:** MVP, last in order · **Layers:** Business, Front-End
- **Dependencies:** Story_007
- **Description:** As a household member, I want to rename or delete locations so that the list keeps matching our home.
- **Deliverables:** a screen listing the locations with rename and delete.
- **Business Rules:** BR-STOCK-005, OQ-001.
- **Acceptance Criteria:**
  1. When I rename a location, then its items appear under the new name.
  2. When I delete a location that has items, then the items stay, in the group without a location, with nothing else changed.
  3. Deleting asks for confirmation and says the items are kept.
- **Test Scenarios:** rename; empty name; delete an empty location; delete one with items; cancel.
- **Regression suite:** Yes.
- **Traceability:** CAP-003.
- **Demo Scope:** delete a location and show its items are still there.
- **Business Value:** fixes typos and changes without losing stock.

---

## Epic B: Barcodes

- **Purpose:** update stock without searching or typing names again.
- **Scope:** recognising a barcode by camera or typed number.
- **Source requirements:** README "Barcode scanning"; CAP-004, NFR-COMPAT-001, NFR-ACC-001.

### Story_008 - Find or add an item by its barcode number
- **Epic:** B · **Context:** MVP · **Layers:** Business, Front-End
- **Dependencies:** Story_006
- **Description:** As a household member, I want to enter a barcode number and act on that product so that I can update stock even when a camera does not work.
- **Deliverables:** a barcode screen with a number field; add or use for a known barcode; the new-item form with the barcode filled in for an unknown one.
- **Business Rules:** BR-STOCK-006, BR-STOCK-007, DEC-002, DEC-003.
- **Acceptance Criteria:**
  1. Given a known barcode, when I enter it, then I see the item with its quantity and can add or use an amount.
  2. Entering a barcode does not change any quantity until I confirm.
  3. Given an unknown barcode, when I enter it, then the new-item form opens with it filled in, and I type the name.
  4. After saving, entering the same barcode shows that item.
  5. A 12-digit code and the same code with a leading zero find the same item.
  6. An empty or non-numeric entry is refused.
- **Test Scenarios:** known; unknown; unknown then known; out-of-stock item; 12 and 13 digits; spaces around the number; a barcode known only in another household counts as unknown.
- **Regression suite:** Yes.
- **Traceability:** CAP-004, NFR-ACC-001.
- **Demo Scope:** type a number, name the product, type it again and add 2.
- **Business Value:** works on every device, and is the fallback for scanning.
- **Out of Scope:** the camera (Story_009).

### Story_009 - Scan a barcode with the camera
- **Epic:** B · **Context:** MVP · **Layers:** Front-End, Integration
- **Dependencies:** Story_008
- **Description:** As a household member, I want to point my phone at a product so that I do not have to type its number.
- **Deliverables:** a camera view on the barcode screen, on Android and web; permission handling; a new APK that includes the camera package.
- **Business Rules:** BR-STOCK-006, BR-STOCK-008, AF-STOCK-003, DEC-005.
- **Acceptance Criteria:**
  1. When I scan an EAN or UPC code, then the same steps as Story_008 follow, without typing.
  2. Holding the camera on one product handles it once, not repeatedly.
  3. When I finish with one product, I can scan the next.
  4. If I refuse camera access, or there is no camera, then I see why and can still type the number.
  5. It works in the installed Android app and on the deployed website in a phone browser.
  6. The app never asks for microphone access.
- **Test Scenarios:** known and unknown product; same product held for several seconds; two products in a row; permission refused, then allowed; device without a camera; QR code ignored.
- **Regression suite:** Manual, on a real phone.
- **Traceability:** CAP-004, NFR-COMPAT-001.
- **Demo Scope:** scan a real package twice: first to name it, then to add one.
- **Business Value:** the headline feature of this work item.
- **Out of Scope:** iOS as a target, scanning several products at once.

---

## Epic C: Stock and shopping lists

- **Purpose:** carry products between what is needed and what is in the house.
- **Scope:** one button in each direction.
- **Source requirements:** README "Shopping lists > Link to stock items"; CAP-005, CAP-006, DEC-004.

### Story_010 - Put a stock item on a shopping list
- **Epic:** C · **Context:** MVP · **Layers:** Business, Front-End
- **Dependencies:** Story_006
- **Description:** As a household member, I want to add a stock item to a shopping list so that we remember to buy it.
- **Deliverables:** an action on a stock item that offers the household's shopping lists.
- **Business Rules:** BR-STOCK-009, AF-STOCK-004.
- **Acceptance Criteria:**
  1. When I choose a list for "Milk", then "Milk" appears on that list, unchecked.
  2. The stock quantity does not change.
  3. With no shopping lists, I am told to create one first.
  4. A message confirms which list it was added to.
- **Test Scenarios:** one list; several lists; no lists; out-of-stock item; a name longer than a shopping item allows.
- **Regression suite:** Yes.
- **Traceability:** CAP-005.
- **Demo Scope:** put a low item on the grocery list.
- **Business Value:** no retyping of what runs out.
- **Out of Scope:** adding low items automatically.
- **Known limit:** shopping item names have a maximum of 160 characters in the database. A longer stock name is refused with a message, not cut off.

### Story_011 - Move a bought item into stock
- **Epic:** C · **Context:** MVP · **Layers:** Persistency, Business, Front-End
- **Dependencies:** Story_006
- **Description:** As a household member, I want to move a checked shopping item into stock so that putting away groceries also updates the list.
- **Deliverables:** a "Move to stock" action on checked shopping items, asking for the quantity.
- **Business Rules:** BR-STOCK-010, BR-STOCK-011, BR-STOCK-013, BR-STOCK-014.
- **Acceptance Criteria:**
  1. Only checked shopping items offer the action.
  2. Given stock "Milk" with 1, when I move checked "milk" with quantity 2, then stock shows 3 and the shopping item is gone.
  3. Given no stock item with that name, when I move it, then a new stock item is created with that name and quantity.
  4. If the item exists in stock, its unit is shown when I enter the quantity.
  5. If the move fails, both the shopping item and the stock are unchanged.
  6. If two members move the same item at once, it is counted once.
- **Test Scenarios:** existing item; new item; different capitals; existing item at 0; quantity 0 or negative refused; connection lost; two members at once.
- **Regression suite:** Yes, including checking and unchecking shopping items.
- **Traceability:** CAP-006.
- **Demo Scope:** check off milk, move it, and see stock go up.
- **Business Value:** closes the loop from list to house.
- **Out of Scope:** moving all checked items at once.
