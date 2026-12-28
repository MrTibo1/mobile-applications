import { useEffect } from 'react';
import { addNetworkStateListener, getNetworkStateAsync, type NetworkState } from 'expo-network';
import { create } from 'zustand';

interface NetworkStatusState {
  isOnline: boolean;
  setOnline: (isOnline: boolean) => void;
}

const useNetworkStatusStore = create<NetworkStatusState>((set) => ({
  // Only browsers know this right away. Phones start as online until the network monitor reports.
  isOnline: typeof navigator === 'undefined' || navigator.onLine !== false,
  setOnline: (isOnline) => set({ isOnline }),
}));

let monitorStarted = false;

export function setNetworkUnavailable(): void {
  useNetworkStatusStore.getState().setOnline(false);
}

export function reportNetworkFailure(error: unknown): void {
  if (isNetworkFailure(error)) setNetworkUnavailable();
}

export function isNetworkFailure(error: unknown): boolean {
  const message = error instanceof Error
    ? error.message
    : typeof error === 'object' && error !== null && 'message' in error
      ? String(error.message)
      : '';
  if (error instanceof TypeError && /failed to fetch|network|load failed/i.test(message)) return true;
  return /failed to fetch|network|offline|connection|timed out|resolve host/i.test(message);
}

/** Uses reachability, because a phone with a VPN still counts as connected in airplane mode. */
function applyNetworkState({ isInternetReachable }: NetworkState): void {
  useNetworkStatusStore.getState().setOnline(isInternetReachable !== false);
}

function startNetworkMonitor(): void {
  if (monitorStarted) return;
  monitorStarted = true;

  addNetworkStateListener(applyNetworkState);
  getNetworkStateAsync().then(applyNetworkState).catch((error: unknown) => {
    console.error('Unable to read the network state.', error);
  });
}

export function useNetworkStatus(): boolean {
  const isOnline = useNetworkStatusStore((state) => state.isOnline);

  useEffect(() => {
    startNetworkMonitor();
  }, []);

  return isOnline;
}
