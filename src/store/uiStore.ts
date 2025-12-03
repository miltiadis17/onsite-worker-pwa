import { create } from 'zustand';

/**
 * UI Store
 *
 * Manages UI-related state like modals, toasts, install prompts, etc.
 */

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface Toast {
  id: string;
  type: ToastType;
  message: string;
  duration?: number; // milliseconds, default 3000
}

export interface Modal {
  id: string;
  component: string; // component name or type
  props?: Record<string, any>;
}

interface UIState {
  // Toast notifications
  toasts: Toast[];

  // Modals
  modals: Modal[];

  // PWA Install prompt
  isInstallPromptVisible: boolean;
  deferredPrompt: any | null; // BeforeInstallPromptEvent

  // Loading states
  globalLoading: boolean;

  // Online/Offline status
  isOnline: boolean;

  // Actions - Toasts
  addToast: (
    type: ToastType,
    message: string,
    duration?: number
  ) => string;
  removeToast: (id: string) => void;
  clearToasts: () => void;

  // Actions - Modals
  openModal: (component: string, props?: Record<string, any>) => string;
  closeModal: (id: string) => void;
  closeAllModals: () => void;

  // Actions - PWA Install
  showInstallPrompt: (deferredPrompt?: any) => void;
  hideInstallPrompt: () => void;
  setDeferredPrompt: (prompt: any) => void;

  // Actions - Loading
  setGlobalLoading: (loading: boolean) => void;

  // Actions - Online status
  setOnlineStatus: (isOnline: boolean) => void;
}

export const useUIStore = create<UIState>((set, get) => ({
  // Initial state
  toasts: [],
  modals: [],
  isInstallPromptVisible: false,
  deferredPrompt: null,
  globalLoading: false,
  isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,

  // Toast actions
  addToast: (type, message, duration = 3000) => {
    const id = `toast-${Date.now()}-${Math.random()}`;
    const toast: Toast = { id, type, message, duration };

    set((state) => ({
      toasts: [...state.toasts, toast],
    }));

    // Auto remove after duration
    if (duration > 0) {
      setTimeout(() => {
        get().removeToast(id);
      }, duration);
    }

    return id;
  },

  removeToast: (id) => {
    set((state) => ({
      toasts: state.toasts.filter((toast) => toast.id !== id),
    }));
  },

  clearToasts: () => {
    set({ toasts: [] });
  },

  // Modal actions
  openModal: (component, props) => {
    const id = `modal-${Date.now()}-${Math.random()}`;
    const modal: Modal = { id, component, props };

    set((state) => ({
      modals: [...state.modals, modal],
    }));

    return id;
  },

  closeModal: (id) => {
    set((state) => ({
      modals: state.modals.filter((modal) => modal.id !== id),
    }));
  },

  closeAllModals: () => {
    set({ modals: [] });
  },

  // PWA Install actions
  showInstallPrompt: (deferredPrompt) => {
    set({
      isInstallPromptVisible: true,
      deferredPrompt: deferredPrompt || get().deferredPrompt,
    });
  },

  hideInstallPrompt: () => {
    set({ isInstallPromptVisible: false });
  },

  setDeferredPrompt: (prompt) => {
    set({ deferredPrompt: prompt });
  },

  // Loading actions
  setGlobalLoading: (loading) => {
    set({ globalLoading: loading });
  },

  // Online status actions
  setOnlineStatus: (isOnline) => {
    set({ isOnline });
  },
}));

// Selectors
export const selectToasts = (state: UIState) => state.toasts;
export const selectModals = (state: UIState) => state.modals;
export const selectIsInstallPromptVisible = (state: UIState) =>
  state.isInstallPromptVisible;
export const selectGlobalLoading = (state: UIState) => state.globalLoading;
export const selectIsOnline = (state: UIState) => state.isOnline;
export const selectHasModals = (state: UIState) => state.modals.length > 0;
export const selectHasToasts = (state: UIState) => state.toasts.length > 0;

// Convenience action creators (can be used outside components)
export const showSuccessToast = (message: string) =>
  useUIStore.getState().addToast('success', message);
export const showErrorToast = (message: string) =>
  useUIStore.getState().addToast('error', message);
export const showWarningToast = (message: string) =>
  useUIStore.getState().addToast('warning', message);
export const showInfoToast = (message: string) =>
  useUIStore.getState().addToast('info', message);
