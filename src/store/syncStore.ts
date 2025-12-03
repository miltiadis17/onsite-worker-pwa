import { create } from 'zustand';

/**
 * Sync Store
 *
 * Manages synchronization status and queue information.
 * Used to track pending reports and sync operations.
 */

export interface SyncQueueItem {
  id: string;
  type: 'report' | 'job';
  timestamp: number;
  retryCount: number;
  error?: string;
}

interface SyncState {
  // Sync status
  isSyncing: boolean;
  lastSyncAt: string | null;
  lastSyncError: string | null;

  // Queue information
  pendingCount: number;
  failedCount: number;
  queueItems: SyncQueueItem[];

  // Actions
  setSyncing: (isSyncing: boolean) => void;
  setLastSyncAt: (timestamp: string) => void;
  setLastSyncError: (error: string | null) => void;
  setPendingCount: (count: number) => void;
  setFailedCount: (count: number) => void;
  setQueueItems: (items: SyncQueueItem[]) => void;
  addToQueue: (item: SyncQueueItem) => void;
  removeFromQueue: (id: string) => void;
  updateSyncStatus: (status: {
    pendingCount?: number;
    failedCount?: number;
    lastSyncAt?: string;
    lastSyncError?: string | null;
  }) => void;
  incrementRetry: (id: string) => void;
  resetSync: () => void;
}

export const useSyncStore = create<SyncState>((set, get) => ({
  // Initial state
  isSyncing: false,
  lastSyncAt: null,
  lastSyncError: null,
  pendingCount: 0,
  failedCount: 0,
  queueItems: [],

  // Actions
  setSyncing: (isSyncing) => {
    set({ isSyncing });
  },

  setLastSyncAt: (timestamp) => {
    set({ lastSyncAt: timestamp });
  },

  setLastSyncError: (error) => {
    set({ lastSyncError: error });
  },

  setPendingCount: (count) => {
    set({ pendingCount: count });
  },

  setFailedCount: (count) => {
    set({ failedCount: count });
  },

  setQueueItems: (items) => {
    set({ queueItems: items });
  },

  addToQueue: (item) => {
    set((state) => ({
      queueItems: [...state.queueItems, item],
      pendingCount: state.pendingCount + 1,
    }));
  },

  removeFromQueue: (id) => {
    set((state) => {
      const updatedItems = state.queueItems.filter((item) => item.id !== id);
      return {
        queueItems: updatedItems,
        pendingCount: Math.max(0, state.pendingCount - 1),
      };
    });
  },

  updateSyncStatus: (status) => {
    set((state) => ({
      ...state,
      ...status,
    }));
  },

  incrementRetry: (id) => {
    set((state) => ({
      queueItems: state.queueItems.map((item) =>
        item.id === id ? { ...item, retryCount: item.retryCount + 1 } : item
      ),
    }));
  },

  resetSync: () => {
    set({
      isSyncing: false,
      lastSyncAt: null,
      lastSyncError: null,
      pendingCount: 0,
      failedCount: 0,
      queueItems: [],
    });
  },
}));

// Selectors
export const selectIsSyncing = (state: SyncState) => state.isSyncing;
export const selectPendingCount = (state: SyncState) => state.pendingCount;
export const selectFailedCount = (state: SyncState) => state.failedCount;
export const selectLastSyncAt = (state: SyncState) => state.lastSyncAt;
export const selectHasPendingItems = (state: SyncState) =>
  state.pendingCount > 0 || state.failedCount > 0;
export const selectQueueItems = (state: SyncState) => state.queueItems;
export const selectSyncError = (state: SyncState) => state.lastSyncError;
