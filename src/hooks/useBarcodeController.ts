import { useRef, useState } from 'react';
import { router, type Href } from 'expo-router';
import { adjustStockQuantity, findStockItemByBarcode, type StockItem } from '../services/stockService';
import { useHouseholdShell } from '../state/HouseholdShellContext';
import { normalizeBarcode } from '../utils/barcode';
import { vibrateOnScan } from '../utils/haptics';
import { formatQuantity } from '../utils/quantity';
import { useOnlineAction } from './useOnlineAction';

/** Finds products by scanned or typed barcode, then adds or uses them (Story_008, Story_009). */
export function useBarcodeController() {
  const { household, isLoading } = useHouseholdShell();
  const { isOnline, isBusy, error, setError, run } = useOnlineAction();
  const [item, setItem] = useState<StockItem | null>(null);
  const [notice, setNotice] = useState('');
  const [isPaused, setIsPaused] = useState(false);
  // The camera reports the same barcode many times a second, faster than state updates (BR-STOCK-008).
  const isScanHandled = useRef(false);

  /** Shows a known product, or opens the new-item form for an unknown one (DEC-002, DEC-003). */
  const findProduct = async (rawBarcode: string) => {
    isScanHandled.current = true;
    setIsPaused(true);
    setNotice('');
    setItem(null);

    await run(async () => {
      if (!household) throw new Error('Household details are unavailable.');
      const barcode = normalizeBarcode(rawBarcode);
      if (!barcode) throw new Error('Barcode: enter digits only.');

      const found = await findStockItemByBarcode(household.id, barcode);
      if (found) setItem(found);
      else router.replace(`/stock/new?barcode=${barcode}` as Href);
    }, 'Unable to look up this barcode.');
  };

  const handleScan = (rawBarcode: string) => {
    if (isScanHandled.current) return;
    vibrateOnScan();
    void findProduct(rawBarcode);
  };

  const handleScanNext = () => {
    setItem(null);
    setError('');
    setNotice('');
    setIsPaused(false);
    isScanHandled.current = false;
  };

  const handleAdjust = (change: number): Promise<boolean> => run(async () => {
    if (!item) return;
    const quantity = await adjustStockQuantity(item.id, change);
    setItem({ ...item, quantity });
    setNotice(`${item.name}: now ${formatQuantity(quantity, item.unit)} in stock.`);
  }, 'Unable to change the quantity.');

  return {
    household,
    item,
    notice,
    isPaused,
    isLoading,
    isOnline,
    isBusy,
    error,
    findProduct,
    handleScan,
    handleScanNext,
    handleAdjust,
  };
}
