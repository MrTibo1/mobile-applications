import { useCallback } from 'react';
import {
  createShoppingListItem,
  deleteShoppingListItem,
  getShoppingListDetails,
  updateShoppingListItem,
  type ShoppingListDetails,
  type ShoppingListItem,
  type ShoppingListItemChanges,
} from '../services/shoppingService';
import type { User } from '../types/User';
import { useHouseholdData } from './useHouseholdData';
import { useNewEntryDraft } from './useNewEntryDraft';
import { useOnlineAction } from './useOnlineAction';
import { useOptimisticChanges } from './useOptimisticChanges';

interface SavedShoppingList {
  list: ShoppingListDetails;
}

const MESSAGES = {
  notSaved: 'This shopping list has not been saved for offline viewing.',
  showingSaved: 'Unable to refresh this list. Showing the saved copy.',
  loadFailed: 'Unable to load shopping list.',
};

/** Open items first, then in the order they were added. */
function sortItems(items: ShoppingListItem[]): ShoppingListItem[] {
  return [...items].sort((first, second) =>
    Number(first.isCompleted) - Number(second.isCompleted) ||
    first.createdAt.localeCompare(second.createdAt));
}

export function useShoppingListController(user: User | null, listId: number) {
  const action = useOnlineAction();
  const { isOnline, isBusy, error, run, refresh } = action;

  const fetchList = useCallback(async (householdId: number): Promise<SavedShoppingList> => {
    if (!Number.isSafeInteger(listId) || listId < 1) throw new Error('Invalid shopping list.');
    return { list: await getShoppingListDetails(householdId, listId) };
  }, [listId]);

  const { household, data, setData, isLoading, reload } = useHouseholdData({
    cacheKey: user ? `shopping-list:${user.id}:${listId}` : '',
    fetchData: fetchList,
    messages: MESSAGES,
    action,
  });
  const { pendingIds, applyChange } = useOptimisticChanges(action);

  const updateItems = (update: (items: ShoppingListItem[]) => ShoppingListItem[]) =>
    setData((current) => current && {
      list: { ...current.list, items: sortItems(update(current.list.items)) },
    });

  const replaceItem = (item: ShoppingListItem) =>
    updateItems((items) => items.map((other) => other.id === item.id ? item : other));

  /** Shows a change to an item at once, saves it, and restores the item when saving fails. */
  const changeItem = (item: ShoppingListItem, changes: ShoppingListItemChanges): Promise<boolean> =>
    applyChange({
      id: item.id,
      show: () => replaceItem({ ...item, ...changes }),
      undo: () => replaceItem(item),
      save: () => updateShoppingListItem(listId, item.id, changes),
      reload,
      failureMessage: 'Unable to update shopping item.',
    });

  const handleDeleteItem = (item: ShoppingListItem): Promise<boolean> =>
    applyChange({
      id: item.id,
      show: () => updateItems((items) => items.filter((other) => other.id !== item.id)),
      undo: () => updateItems((items) => [...items, item]),
      save: () => deleteShoppingListItem(listId, item.id),
      reload,
      failureMessage: 'Unable to delete shopping item.',
    });

  const saveNewItem = async (name: string): Promise<boolean> => {
    if (!user) return false;
    return run(async () => {
      await createShoppingListItem(listId, user.id, name);
      await refresh(reload);
    }, 'Unable to add item.');
  };

  return {
    household,
    list: data?.list ?? null,
    draft: useNewEntryDraft({ save: saveNewItem }),
    isOnline,
    isLoading,
    isBusy,
    pendingItemIds: pendingIds,
    error,
    handleEditItem: (item: ShoppingListItem, name: string) => changeItem(item, { name: name.trim() }),
    handleToggleItem: (item: ShoppingListItem) => changeItem(item, { isCompleted: !item.isCompleted }),
    handleDeleteItem,
    reload,
  };
}
