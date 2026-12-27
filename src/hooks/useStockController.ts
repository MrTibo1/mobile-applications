import { useCallback, useEffect, useState } from 'react';
import { router, useFocusEffect, type Href } from 'expo-router';
import { getOfflineSnapshot, saveOfflineSnapshot } from '../services/offlineCache';
import { adjustStockQuantity, getStockItems, type StockItem } from '../services/stockService';
import { getStorageLocations, type StorageLocation } from '../services/storageLocationService';
import { useHouseholdShell } from '../state/HouseholdShellContext';
import type { User } from '../types/User';
import { getErrorMessage } from '../utils/errors';
import { reportNetworkFailure } from './useNetworkStatus';
import { useOnlineAction } from './useOnlineAction';

interface Stock {
  items: StockItem[];
  locations: StorageLocation[];
}

interface StockLoadResult {
  stock: Stock | null;
  message: string;
}

async function fetchStock(householdId: number): Promise<Stock> {
  const [items, locations] = await Promise.all([
    getStockItems(householdId),
    getStorageLocations(householdId),
  ]);
  return { items, locations };
}

/** Loads stock from the server, or the saved copy when offline or when loading fails. */
async function loadStock(householdId: number, cacheKey: string, isOnline: boolean): Promise<StockLoadResult> {
  if (!isOnline) {
    const saved = await getOfflineSnapshot<Stock>(cacheKey);
    return {
      stock: saved,
      message: saved ? '' : 'No saved stock is available. Connect to the internet to load it.',
    };
  }

  try {
    return { stock: await fetchStock(householdId), message: '' };
  } catch (loadError) {
    reportNetworkFailure(loadError);
    const saved = await getOfflineSnapshot<Stock>(cacheKey);
    return {
      stock: saved,
      message: saved
        ? 'Unable to refresh stock. Showing the saved copy.'
        : getErrorMessage(loadError, 'Unable to load stock.'),
    };
  }
}

/** The stock list: loads it each time the page is opened and changes quantities (Story_005, 006). */
export function useStockController(user: User | null) {
  const { household, isLoading: isHouseholdLoading } = useHouseholdShell();
  const { isOnline, isBusy, error, setError, run } = useOnlineAction();
  const [stock, setStock] = useState<Stock | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const householdId = household?.id;
  const cacheKey = user && householdId ? `stock:${user.id}:${householdId}` : '';

  useFocusEffect(useCallback(() => {
    if (isHouseholdLoading) return undefined;
    if (!householdId) {
      if (isOnline) router.replace('/(app)/household' as Href);
      setIsLoading(false);
      return undefined;
    }

    let active = true;
    void loadStock(householdId, cacheKey, isOnline).then((result) => {
      if (!active) return;
      setStock(result.stock);
      setError(result.message);
      setIsLoading(false);
    });
    return () => { active = false; };
  }, [cacheKey, householdId, isHouseholdLoading, isOnline, setError]));

  useEffect(() => {
    if (stock && cacheKey) void saveOfflineSnapshot(cacheKey, stock);
  }, [cacheKey, stock]);

  const handleAdjust = (item: StockItem, change: number): Promise<boolean> => run(async () => {
    const quantity = await adjustStockQuantity(item.id, change);
    setStock((current) => current && {
      ...current,
      items: current.items.map((other) => other.id === item.id ? { ...other, quantity } : other),
    });
  }, 'Unable to change the quantity.');

  return {
    household,
    items: stock?.items ?? [],
    locations: stock?.locations ?? [],
    hasStock: stock !== null,
    isLoading,
    isOnline,
    isBusy,
    error,
    handleAdjust,
  };
}
