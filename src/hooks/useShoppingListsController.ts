import { useState } from 'react';
import { createShoppingList, getShoppingLists, type ShoppingListSummary } from '../services/shoppingService';
import type { User } from '../types/User';
import { useHouseholdData } from './useHouseholdData';
import { useOnlineAction } from './useOnlineAction';

interface SavedShoppingLists {
  lists: ShoppingListSummary[];
}

const MESSAGES = {
  notSaved: 'No saved shopping lists are available. Connect to the internet to load them.',
  showingSaved: 'Unable to refresh shopping lists. Showing the saved copy.',
  loadFailed: 'Unable to load shopping lists.',
};

async function fetchShoppingLists(householdId: number): Promise<SavedShoppingLists> {
  return { lists: await getShoppingLists(householdId) };
}

/** The household's shopping lists and the dialog for creating one. */
export function useShoppingListsController(user: User | null) {
  const action = useOnlineAction();
  const { isOnline, isBusy, error, setError, run, refresh } = action;
  const { household, data, isLoading, reload } = useHouseholdData({
    cacheKey: user ? `shopping-lists:${user.id}` : '',
    fetchData: fetchShoppingLists,
    messages: MESSAGES,
    action,
  });
  /** The title typed in the dialog, or null while the dialog is closed. */
  const [newTitle, setNewTitle] = useState<string | null>(null);

  const changeTitle = (title: string | null) => {
    setNewTitle(title);
    setError('');
  };

  const handleCreate = async () => {
    if (!household || !user || newTitle === null) return;
    await run(async () => {
      await createShoppingList(household.id, user.id, newTitle);
      setNewTitle(null);
      await refresh(reload);
    }, 'Unable to create shopping list.');
  };

  return {
    household,
    lists: data?.lists ?? [],
    newTitle,
    isOnline,
    isLoading,
    isBusy,
    error,
    openDialog: () => changeTitle(''),
    closeDialog: () => { if (!isBusy) changeTitle(null); },
    changeTitle,
    handleCreate,
  };
}
