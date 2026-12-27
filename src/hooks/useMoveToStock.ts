import { useState } from 'react';
import type { ShoppingListItem } from '../services/shoppingService';
import { findStockItemByName, moveShoppingItemToStock, type StockItem } from '../services/stockService';
import { parseAmount } from '../utils/quantity';
import { useOnlineAction } from './useOnlineAction';

interface PendingMove {
  shoppingItem: ShoppingListItem;
  /** The stock item it will be added to, or null when a new one will be created. */
  stockItem: StockItem | null;
}

/** Moves a checked shopping item into stock after asking for the quantity (Story_011, CAP-006). */
export function useMoveToStock(householdId: number | undefined, onMoved: () => Promise<void>) {
  const { isBusy, error, setError, run } = useOnlineAction();
  const [pendingMove, setPendingMove] = useState<PendingMove | null>(null);
  const [quantityText, setQuantityText] = useState('1');

  const startMove = async (shoppingItem: ShoppingListItem) => {
    if (!householdId) return;
    await run(async () => {
      const stockItem = await findStockItemByName(householdId, shoppingItem.name);
      setQuantityText('1');
      setPendingMove({ shoppingItem, stockItem });
    }, 'Unable to check the stock.');
  };

  const cancelMove = () => {
    if (isBusy) return;
    setPendingMove(null);
    setError('');
  };

  const confirmMove = async () => {
    if (!pendingMove) return;
    const isMoved = await run(
      async () => moveShoppingItemToStock(pendingMove.shoppingItem.id, parseAmount(quantityText, 'Quantity')),
      'Unable to move this item to stock.',
    );
    if (!isMoved) return;
    setPendingMove(null);
    await run(onMoved, 'The item was moved, but the list could not be refreshed.');
  };

  return {
    pendingMove,
    quantityText,
    isBusy,
    error,
    setQuantityText,
    startMove,
    cancelMove,
    confirmMove,
  };
}
