import type { StockItem, StockItemInput } from '../services/stockService';
import { normalizeBarcode } from './barcode';
import { parseQuantity } from './quantity';

/** What the member typed in the stock item form. */
export interface StockItemFormValues {
  name: string;
  quantity: string;
  unit: string;
  minimumQuantity: string;
  barcode: string;
  locationId: number | null;
}

/** An empty form; a new item starts at quantity 1 (OQ-005). */
export function createEmptyFormValues(barcode = ''): StockItemFormValues {
  return { name: '', quantity: '1', unit: '', minimumQuantity: '', barcode, locationId: null };
}

export function toFormValues(item: StockItem): StockItemFormValues {
  return {
    name: item.name,
    quantity: String(item.quantity),
    unit: item.unit ?? '',
    minimumQuantity: item.minimumQuantity === null ? '' : String(item.minimumQuantity),
    barcode: item.barcode ?? '',
    locationId: item.locationId,
  };
}

function parseBarcodeField(text: string): string | null {
  if (!text.trim()) return null;
  const barcode = normalizeBarcode(text);
  if (barcode === null) throw new Error('Barcode: use digits only.');
  return barcode;
}

/** Checks the form and throws an error naming the first wrong field (Story_005 AC 3). */
export function parseFormValues(values: StockItemFormValues): StockItemInput {
  const name = values.name.trim();
  if (!name) throw new Error('Name: enter a name.');

  return {
    name,
    quantity: parseQuantity(values.quantity, 'Quantity'),
    unit: values.unit.trim() || null,
    minimumQuantity: values.minimumQuantity.trim()
      ? parseQuantity(values.minimumQuantity, 'Minimum quantity')
      : null,
    barcode: parseBarcodeField(values.barcode),
    locationId: values.locationId,
  };
}
