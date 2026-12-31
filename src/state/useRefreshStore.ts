import { create } from 'zustand';

interface RefreshState {
  /** Changes when the open page should load its data again. */
  refreshKey: number;
  requestRefresh: () => void;
}

export const useRefreshStore = create<RefreshState>((set) => ({
  refreshKey: 0,
  requestRefresh: () => set((state) => ({ refreshKey: state.refreshKey + 1 })),
}));
