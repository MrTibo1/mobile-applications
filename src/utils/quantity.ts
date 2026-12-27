/**
 * Reads a typed quantity, accepting a decimal point or comma.
 * Throws an error naming the field when it is not a number of zero or more (Story_005 AC 3, 4).
 */
export function parseQuantity(text: string, fieldLabel: string): number {
  const normalized = text.trim().replace(',', '.');
  if (!/^\d+(\.\d+)?$/.test(normalized)) {
    throw new Error(`${fieldLabel}: enter a number of zero or more.`);
  }
  return Number(normalized);
}

/** Reads an amount to add, use or move, which must be above zero (Story_006, Story_011). */
export function parseAmount(text: string, fieldLabel: string): number {
  const amount = parseQuantity(text, fieldLabel);
  if (amount === 0) throw new Error(`${fieldLabel}: enter a number above zero.`);
  return amount;
}

/** Shows a quantity with its unit exactly as typed, for example "0.5 kg" or "3". */
export function formatQuantity(quantity: number, unit: string | null): string {
  return unit ? `${quantity} ${unit}` : String(quantity);
}
