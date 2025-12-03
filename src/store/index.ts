/**
 * Store Barrel Export
 *
 * Central export point for all Zustand stores
 */

export {
  useAuthStore,
  selectCurrentMaster,
  selectMasterId,
  selectMasterName,
  selectIsAuthenticated,
} from './authStore';

export {
  useSyncStore,
  selectIsSyncing,
  selectPendingCount,
  selectFailedCount,
  selectLastSyncAt,
  selectHasPendingItems,
  selectQueueItems,
  selectSyncError,
  type SyncQueueItem,
} from './syncStore';

export {
  useUIStore,
  selectToasts,
  selectModals,
  selectIsInstallPromptVisible,
  selectGlobalLoading,
  selectIsOnline,
  selectHasModals,
  selectHasToasts,
  showSuccessToast,
  showErrorToast,
  showWarningToast,
  showInfoToast,
  type Toast,
  type ToastType,
  type Modal,
} from './uiStore';
