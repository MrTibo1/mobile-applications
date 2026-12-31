import { Platform } from 'react-native';

/**
 * Whether the open camera has a light that can be switched on. Phones do; in a browser it depends
 * on the camera that is showing, so call this once the camera is ready.
 */
export function hasTorch(): boolean {
  if (Platform.OS !== 'web') return true;
  const stream = document.querySelector('video')?.srcObject;
  if (!(stream instanceof MediaStream)) return false;
  const capabilities = stream.getVideoTracks()[0]?.getCapabilities?.() ?? {};
  return 'torch' in capabilities && capabilities.torch === true;
}
