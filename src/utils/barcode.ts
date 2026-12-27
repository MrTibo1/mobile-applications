const UPC_A_LENGTH = 12;

/**
 * Cleans a typed or scanned barcode, or returns null when it is not a number (Story_008).
 *
 * Scanners report the same product as 12-digit UPC-A or as 13-digit EAN with a leading zero,
 * so 12-digit codes get that zero and both find the same item (ADR004).
 */
export function normalizeBarcode(value: string): string | null {
  const digits = value.replace(/[\s-]/g, '');
  if (!/^\d+$/.test(digits)) return null;
  return digits.length === UPC_A_LENGTH ? `0${digits}` : digits;
}
