import type { Database } from './database.types';
import { getSupabaseClient } from './supabaseClient';

type StockItemRow = Omit<
  Database['public']['Tables']['stock_items']['Row'],
  'household_id' | 'updated_at' | 'updated_by'
>;

export interface StockItem {
  id: number;
  name: string;
  quantity: number;
  unit: string | null;
  minimumQuantity: number | null;
  barcode: string | null;
  locationId: number | null;
}

export type StockItemInput = Omit<StockItem, 'id'>;

export type StockLevel = 'IN_STOCK' | 'LOW' | 'OUT_OF_STOCK';

const STOCK_ITEM_COLUMNS = 'id, name, quantity, unit, minimum_quantity, barcode, location_id';
const UNIQUE_VIOLATION = '23505';
const CHECK_VIOLATION = '23514';
const ITEM_GONE_MESSAGE = 'This stock item no longer exists.';

function mapStockItem(row: StockItemRow): StockItem {
  return {
    id: row.id,
    name: row.name,
    quantity: row.quantity,
    unit: row.unit,
    minimumQuantity: row.minimum_quantity,
    barcode: row.barcode,
    locationId: row.location_id,
  };
}

/** Column values for the given fields; fields left out stay undefined and are not sent. */
function toColumns(input: Partial<StockItemInput>) {
  return {
    quantity: input.quantity,
    unit: input.unit,
    minimum_quantity: input.minimumQuantity,
    barcode: input.barcode,
    location_id: input.locationId,
  };
}

/** The only definition of low and out of stock (BR-STOCK-002). Exactly at the minimum is not low. */
export function getStockLevel(item: Pick<StockItem, 'quantity' | 'minimumQuantity'>): StockLevel {
  if (item.quantity === 0) return 'OUT_OF_STOCK';
  if (item.minimumQuantity !== null && item.quantity < item.minimumQuantity) return 'LOW';
  return 'IN_STOCK';
}

export async function getStockItems(householdId: number): Promise<StockItem[]> {
  const { data, error } = await getSupabaseClient()
    .from('stock_items')
    .select(STOCK_ITEM_COLUMNS)
    .eq('household_id', householdId)
    .order('name', { ascending: true })
    .order('id', { ascending: true });
  if (error) throw error;
  return (data ?? []).map(mapStockItem);
}

export async function getStockItem(householdId: number, itemId: number): Promise<StockItem> {
  const { data, error } = await getSupabaseClient()
    .from('stock_items')
    .select(STOCK_ITEM_COLUMNS)
    .eq('household_id', householdId)
    .eq('id', itemId)
    .maybeSingle();
  if (error) throw error;
  if (!data) throw new Error(ITEM_GONE_MESSAGE);
  return mapStockItem(data);
}

/** Finds the household's item with this normalized barcode, or null when it is unknown (Story_008). */
export async function findStockItemByBarcode(
  householdId: number,
  barcode: string,
): Promise<StockItem | null> {
  const { data, error } = await getSupabaseClient()
    .from('stock_items')
    .select(STOCK_ITEM_COLUMNS)
    .eq('household_id', householdId)
    .eq('barcode', barcode)
    .maybeSingle();
  if (error) throw error;
  return data ? mapStockItem(data) : null;
}

/**
 * Finds the item a shopping item with this name will be added to, or null when a new item will be
 * created (BR-STOCK-013). Same rule as move_shopping_item_to_stock: ignores case, oldest item wins.
 */
export async function findStockItemByName(householdId: number, name: string): Promise<StockItem | null> {
  const wantedName = name.trim().toLowerCase();
  const matches = (await getStockItems(householdId))
    .filter((item) => item.name.trim().toLowerCase() === wantedName)
    .sort((first, second) => first.id - second.id);
  return matches[0] ?? null;
}

/** Names the item that already uses a barcode (AF-STOCK-002). */
async function createDuplicateBarcodeError(
  householdId: number,
  barcode: string | null | undefined,
): Promise<Error> {
  const existing = barcode ? await findStockItemByBarcode(householdId, barcode) : null;
  return new Error(existing
    ? `Barcode: already used by "${existing.name}".`
    : 'Barcode: already used by another item.');
}

export async function createStockItem(householdId: number, input: StockItemInput): Promise<void> {
  const { error } = await getSupabaseClient()
    .from('stock_items')
    .insert({ household_id: householdId, name: input.name, ...toColumns(input) });
  if (error?.code === UNIQUE_VIOLATION) throw await createDuplicateBarcodeError(householdId, input.barcode);
  if (error) throw error;
}

/** Saves the given fields only, so leaving out the quantity cannot undo another member's change. */
export async function updateStockItem(
  householdId: number,
  itemId: number,
  changes: Partial<StockItemInput>,
): Promise<void> {
  const { data, error } = await getSupabaseClient()
    .from('stock_items')
    .update({ name: changes.name, ...toColumns(changes) })
    .eq('id', itemId)
    .eq('household_id', householdId)
    .select('id');
  if (error?.code === UNIQUE_VIOLATION) throw await createDuplicateBarcodeError(householdId, changes.barcode);
  if (error) throw error;
  if (data.length === 0) throw new Error(ITEM_GONE_MESSAGE);
}

export async function deleteStockItem(householdId: number, itemId: number): Promise<void> {
  const { error } = await getSupabaseClient()
    .from('stock_items')
    .delete()
    .eq('id', itemId)
    .eq('household_id', householdId);
  if (error) throw error;
}

/**
 * Adds to (positive) or uses from (negative) an item and returns the new quantity (Story_006).
 * The database does the sum, so changes by two members at once both count.
 */
export async function adjustStockQuantity(itemId: number, change: number): Promise<number> {
  const { data, error } = await getSupabaseClient()
    .rpc('adjust_stock_quantity', { p_item_id: itemId, p_change: change });
  if (error?.code === CHECK_VIOLATION) throw new Error('You cannot use more than is left.');
  if (error) throw error;
  return data;
}

/** Moves a checked shopping item into stock and off its list, both or neither (Story_011). */
export async function moveShoppingItemToStock(shoppingItemId: number, quantity: number): Promise<void> {
  const { error } = await getSupabaseClient().rpc('move_shopping_item_to_stock', {
    p_shopping_item_id: shoppingItemId,
    p_quantity: quantity,
  });
  if (error) throw error;
}
