import { Vibration } from 'react-native';

const SCAN_VIBRATION_MS = 120;

/** A short vibration confirming that a barcode was read. Devices that cannot vibrate do nothing. */
export function vibrateOnScan(): void {
  Vibration.vibrate(SCAN_VIBRATION_MS);
}
