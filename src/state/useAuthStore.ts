import { create } from 'zustand';
import {
  getCurrentUser,
  login as loginService,
  logout as logoutService,
} from '../services/authService';
import { updateTaskNotifications } from '../services/taskNotificationService';
import type { User } from '../types/User';
import { getErrorMessage } from '../utils/errors';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  authError: string | null;
  initialize: () => Promise<void>;
  setUser: (user: User | null) => void;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,
  authError: null,
  initialize: async () => {
    try {
      const user = await getCurrentUser();
      set({ user, isAuthenticated: user !== null, isLoading: false, authError: null });
    } catch (error) {
      set({ isLoading: false, authError: getErrorMessage(error, 'Unable to restore session.') });
    }
  },
  setUser: (user) => set({ user, isAuthenticated: user !== null, isLoading: false, authError: null }),
  login: async (email, password) => {
    set({ isLoading: true, authError: null });
    try {
      const user = await loginService(email, password);
      set({ user, isAuthenticated: true, isLoading: false });
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },
  logout: async () => {
    await logoutService();
    set({ user: null, isAuthenticated: false, authError: null });
    // Removes the reminders of the member who signed out from this device.
    updateTaskNotifications().catch((error: unknown) => {
      console.error('Unable to remove the planned notifications.', error);
    });
  },
}));
