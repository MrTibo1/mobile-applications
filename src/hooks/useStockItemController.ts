import { useEffect, useState } from 'react';
import { router, type Href } from 'expo-router';
import {
  createStockItem,
  deleteStockItem,
  getStockItem,
  updateStockItem,
  type StockItem,
  type StockItemInput,
} from '../services/stockService';
import {
  createStorageLocation,
  getStorageLocations,
  type StorageLocation,
} from '../services/storageLocationService';
import { useHouseholdShell } from '../state/HouseholdShellContext';
import {
  createEmptyFormValues,
  parseFormValues,
  toFormValues,
  type StockItemFormValues,
} from '../utils/stockItemForm';
import { useOnlineAction } from './useOnlineAction';

interface StockItemControllerOptions {
  /** The item to edit, or null to add a new one. */
  itemId: number | null;
  /** Barcode to start a new item with, when it comes from the barcode page (Story_008). */
  barcode?: string;
  /** Page to open after saving or deleting. */
  returnTo: Href;
}

/** Leaves out an untouched quantity, so saving other fields cannot undo another member's change. */
function withoutUnchangedQuantity(item: StockItem, input: StockItemInput): Partial<StockItemInput> {
  const { quantity, ...otherFields } = input;
  return quantity === item.quantity ? otherFields : input;
}

/** The form for one stock item: adding (Story_005), editing and deleting (Story_006). */
export function useStockItemController({ itemId, barcode, returnTo }: StockItemControllerOptions) {
  const { household, isLoading: isHouseholdLoading } = useHouseholdShell();
  const { isOnline, isBusy, error, setError, run } = useOnlineAction();
  const [item, setItem] = useState<StockItem | null>(null);
  const [values, setValues] = useState(() => createEmptyFormValues(barcode));
  const [locations, setLocations] = useState<StorageLocation[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const householdId = household?.id;
  const canLoad = Boolean(householdId) && isOnline;

  // Loads once: reconnecting must not overwrite what the member has already typed.
  useEffect(() => {
    if (!householdId || !isOnline || isLoaded) return undefined;
    let active = true;

    const load = async () => {
      const [loadedLocations, loadedItem] = await Promise.all([
        getStorageLocations(householdId),
        itemId === null ? null : getStockItem(householdId, itemId),
      ]);
      if (!active) return;
      setLocations(loadedLocations);
      setItem(loadedItem);
      if (loadedItem) setValues(toFormValues(loadedItem));
    };

    void run(load, 'Unable to load this page.').then(() => {
      if (active) setIsLoaded(true);
    });
    return () => { active = false; };
  }, [householdId, isLoaded, isOnline, itemId]);

  const updateValues = (changes: Partial<StockItemFormValues>) => {
    setValues((current) => ({ ...current, ...changes }));
    setError('');
  };

  const handleSave = async () => {
    if (!householdId) return;
    const isSaved = await run(async () => {
      const input = parseFormValues(values);
      if (item) await updateStockItem(householdId, item.id, withoutUnchangedQuantity(item, input));
      else await createStockItem(householdId, input);
    }, 'Unable to save this item.');
    if (isSaved) router.replace(returnTo);
  };

  const handleDelete = async () => {
    if (!householdId || !item) return;
    const isDeleted = await run(() => deleteStockItem(householdId, item.id), 'Unable to delete this item.');
    if (isDeleted) router.replace(returnTo);
  };

  /** Adds a location and selects it for this item (Story_007). */
  const handleAddLocation = async (name: string): Promise<boolean> => {
    if (!householdId) return false;
    return run(async () => {
      const location = await createStorageLocation(householdId, name);
      setLocations((current) => [...current, location]);
      setValues((current) => ({ ...current, locationId: location.id }));
    }, 'Unable to add this location.');
  };

  return {
    household,
    item,
    values,
    locations,
    isLoading: isHouseholdLoading || (canLoad && !isLoaded),
    isOnline,
    isBusy,
    error,
    updateValues,
    handleSave,
    handleDelete,
    handleAddLocation,
  };
}
