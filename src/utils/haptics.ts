import * as Haptics from 'expo-haptics';

/** A short vibration confirming that a barcode was read. Devices that cannot vibrate do nothing. */
export function vibrateOnScan(): void {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
}
