import { getProfileNames, type NameLookup } from './profileService';
import { getSupabaseClient } from './supabaseClient';
import type { TableRow } from './tableRow';

type ShoppingListRow = TableRow<'shopping_lists'>;
type ShoppingListItemRow = TableRow<'shopping_list_items'>;

export interface ShoppingListSummary {
  id: number;
  title: string;
  itemCount: number;
  preview: string[];
  hasMoreItems: boolean;
  updatedAt: string;
  updatedByName: string;
}

export interface ShoppingListItem {
  id: number;
  name: string;
  isCompleted: boolean;
  createdAt: string;
}

export interface ShoppingListDetails extends ShoppingListSummary {
  items: ShoppingListItem[];
}

/** The parts of a shopping item a member can change. */
export type ShoppingListItemChanges = Partial<Pick<ShoppingListItem, 'name' | 'isCompleted'>>;

const LIST_COLUMNS = 'id, household_id, title, updated_at, updated_by';
const ITEM_COLUMNS = 'id, shopping_list_id, name, is_completed, created_at, updated_at, updated_by';
const PREVIEW_LENGTH = 2;
/** Longest item name the database accepts. */
const MAX_ITEM_NAME_LENGTH = 160;

function mapItem(row: ShoppingListItemRow): ShoppingListItem {
  return { id: row.id, name: row.name, isCompleted: row.is_completed, createdAt: row.created_at };
}

function mapSummary(
  list: ShoppingListRow,
  items: ShoppingListItemRow[],
  nameOf: NameLookup,
): ShoppingListSummary {
  return {
    id: list.id,
    title: list.title,
    itemCount: items.length,
    preview: items.slice(0, PREVIEW_LENGTH).map((item) => item.name),
    hasMoreItems: items.length > PREVIEW_LENGTH,
    updatedAt: list.updated_at,
    updatedByName: nameOf(list.updated_by),
  };
}

function cleanItemName(name: string): string {
  const cleanName = name.trim();
  if (!cleanName) throw new Error('Enter an item.');
  if (cleanName.length > MAX_ITEM_NAME_LENGTH) {
    throw new Error(`This name is too long for a shopping list (maximum ${MAX_ITEM_NAME_LENGTH} characters).`);
  }
  return cleanName;
}

/** Loads the items of the given lists, open items first and then oldest first. */
async function getItemRows(listIds: number[]): Promise<ShoppingListItemRow[]> {
  if (listIds.length === 0) return [];
  const { data, error } = await getSupabaseClient()
    .from('shopping_list_items')
    .select(ITEM_COLUMNS)
    .in('shopping_list_id', listIds)
    .order('is_completed', { ascending: true })
    .order('created_at', { ascending: true });
  if (error) throw error;
  return data;
}

export async function getShoppingLists(householdId: number): Promise<ShoppingListSummary[]> {
  const { data: lists, error } = await getSupabaseClient()
    .from('shopping_lists')
    .select(LIST_COLUMNS)
    .eq('household_id', householdId)
    .order('updated_at', { ascending: false });
  if (error) throw error;

  const [items, nameOf] = await Promise.all([
    getItemRows(lists.map((list) => list.id)),
    getProfileNames(lists.map((list) => list.updated_by)),
  ]);
  return lists.map((list) =>
    mapSummary(list, items.filter((item) => item.shopping_list_id === list.id), nameOf));
}

export async function getShoppingListDetails(
  householdId: number,
  listId: number,
): Promise<ShoppingListDetails> {
  const { data: list, error } = await getSupabaseClient()
    .from('shopping_lists')
    .select(LIST_COLUMNS)
    .eq('id', listId)
    .eq('household_id', householdId)
    .maybeSingle();
  if (error) throw error;
  if (!list) throw new Error('Shopping list not found.');

  const [items, nameOf] = await Promise.all([getItemRows([list.id]), getProfileNames([list.updated_by])]);
  return { ...mapSummary(list, items, nameOf), items: items.map(mapItem) };
}

export async function createShoppingList(
  householdId: number,
  userId: string,
  title: string,
): Promise<void> {
  const cleanTitle = title.trim();
  if (!cleanTitle) throw new Error('Enter a list title.');

  const { error } = await getSupabaseClient().from('shopping_lists').insert({
    household_id: householdId,
    title: cleanTitle,
    updated_by: userId,
  });
  if (error) throw error;
}

export async function createShoppingListItem(
  listId: number,
  userId: string,
  name: string,
): Promise<void> {
  const { error } = await getSupabaseClient().from('shopping_list_items').insert({
    shopping_list_id: listId,
    name: cleanItemName(name),
    updated_by: userId,
  });
  if (error) throw error;
}

export async function deleteShoppingListItem(listId: number, itemId: number): Promise<void> {
  const { error } = await getSupabaseClient()
    .from('shopping_list_items')
    .delete()
    .eq('id', itemId)
    .eq('shopping_list_id', listId);
  if (error) throw error;
}

/** Saves only the given changes. The database records who made the change and when. */
export async function updateShoppingListItem(
  listId: number,
  itemId: number,
  changes: ShoppingListItemChanges,
): Promise<void> {
  const { error } = await getSupabaseClient()
    .from('shopping_list_items')
    .update({
      name: changes.name === undefined ? undefined : cleanItemName(changes.name),
      is_completed: changes.isCompleted,
    })
    .eq('id', itemId)
    .eq('shopping_list_id', listId);
  if (error) throw error;
}
