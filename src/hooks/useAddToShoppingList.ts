import { useState } from 'react';
import {
  createShoppingListItem,
  getShoppingLists,
  type ShoppingListSummary,
} from '../services/shoppingService';
import type { User } from '../types/User';
import { useOnlineAction } from './useOnlineAction';

/** Puts a product's name on one of the household's shopping lists (Story_010, CAP-005). */
export function useAddToShoppingList(user: User | null, householdId: number | undefined) {
  const { isBusy, error, run } = useOnlineAction();
  const [lists, setLists] = useState<ShoppingListSummary[] | null>(null);
  const [notice, setNotice] = useState('');

  const showLists = async () => {
    if (!householdId) return;
    setNotice('');
    await run(async () => setLists(await getShoppingLists(householdId)), 'Unable to load shopping lists.');
  };

  const addToList = async (list: ShoppingListSummary, itemName: string) => {
    if (!user) return;
    const isAdded = await run(
      () => createShoppingListItem(list.id, user.id, itemName),
      'Unable to add this to the shopping list.',
    );
    if (!isAdded) return;
    setLists(null);
    setNotice(`"${itemName}" was added to ${list.title}.`);
  };

  return { lists, notice, isBusy, error, showLists, hideLists: () => setLists(null), addToList };
}
