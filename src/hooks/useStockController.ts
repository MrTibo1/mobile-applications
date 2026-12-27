import { adjustStockQuantity, getStockItems, type StockItem } from '../services/stockService';
import { getStorageLocations, type StorageLocation } from '../services/storageLocationService';
import type { User } from '../types/User';
import { useHouseholdData } from './useHouseholdData';
import { useOnlineAction } from './useOnlineAction';

interface Stock {
  items: StockItem[];
  locations: StorageLocation[];
}

const MESSAGES = {
  notSaved: 'No saved stock is available. Connect to the internet to load it.',
  showingSaved: 'Unable to refresh stock. Showing the saved copy.',
  loadFailed: 'Unable to load stock.',
};

async function fetchStock(householdId: number): Promise<Stock> {
  const [items, locations] = await Promise.all([
    getStockItems(householdId),
    getStorageLocations(householdId),
  ]);
  return { items, locations };
}

/** The stock list and changing its quantities (Story_005, Story_006). */
export function useStockController(user: User | null) {
  const action = useOnlineAction();
  const { isOnline, isBusy, error, run } = action;
  const { household, data: stock, setData: setStock, isLoading } = useHouseholdData({
    cacheKey: user ? `stock:${user.id}` : '',
    fetchData: fetchStock,
    messages: MESSAGES,
    action,
  });

  const handleAdjust = (item: StockItem, change: number): Promise<boolean> => run(async () => {
    const quantity = await adjustStockQuantity(item.id, change);
    setStock((current) => current && {
      ...current,
      items: current.items.map((other) => other.id === item.id ? { ...other, quantity } : other),
    });
  }, 'Unable to change the quantity.');

  return { household, stock, isLoading, isOnline, isBusy, error, handleAdjust };
}
