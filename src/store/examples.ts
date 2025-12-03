/**
 * Store Usage Examples
 *
 * Practical examples of how to use Zustand stores in components and services
 */

import { useAuthStore, useSyncStore, useUIStore } from './index';

// ======================
// Auth Store Examples
// ======================

/**
 * Example 1: Simple authentication check in a component
 */
export function AuthExample1() {
  /*
  import { useAuthStore } from '@/store';

  function ProtectedComponent() {
    const currentMaster = useAuthStore((state) => state.currentMaster);
    const isAuthenticated = useAuthStore((state) => state.isAuthenticated());

    if (!isAuthenticated) {
      return <div>Please select a technician</div>;
    }

    return <div>Welcome, {currentMaster?.name}!</div>;
  }
  */
}

/**
 * Example 2: Using selectors for better performance
 */
export function AuthExample2() {
  /*
  import { useAuthStore, selectMasterId, selectMasterName } from '@/store';

  function UserProfile() {
    // Only re-renders when masterId changes (not on any auth store change)
    const masterId = useAuthStore(selectMasterId);
    const masterName = useAuthStore(selectMasterName);

    return (
      <div>
        <p>ID: {masterId}</p>
        <p>Name: {masterName}</p>
      </div>
    );
  }
  */
}

/**
 * Example 3: Login/logout actions
 */
export function AuthExample3() {
  /*
  import { useAuthStore } from '@/store';
  import { mastersApi } from '@/lib/api';

  function TechnicianSelector() {
    const setMaster = useAuthStore((state) => state.setMaster);
    const clearMaster = useAuthStore((state) => state.clearMaster);

    const handleSelectMaster = async (masterId: string) => {
      const { data: master } = await mastersApi.getById(masterId);
      setMaster(master);
    };

    const handleLogout = () => {
      clearMaster();
    };

    return (
      <>
        <button onClick={() => handleSelectMaster('master-1')}>
          Select Master 1
        </button>
        <button onClick={handleLogout}>Logout</button>
      </>
    );
  }
  */
}

/**
 * Example 4: Using auth state outside components
 */
export function AuthExample4() {
  /*
  // In a service or utility file
  import { useAuthStore } from '@/store';

  export function getCurrentMasterId(): string | null {
    return useAuthStore.getState().currentMaster?.id ?? null;
  }

  export function requireAuth(): string {
    const masterId = getCurrentMasterId();
    if (!masterId) {
      throw new Error('Not authenticated');
    }
    return masterId;
  }
  */
}

// ======================
// Sync Store Examples
// ======================

/**
 * Example 5: Display sync status
 */
export function SyncExample1() {
  /*
  import { useSyncStore, selectPendingCount, selectIsSyncing } from '@/store';

  function SyncStatusWidget() {
    const isSyncing = useSyncStore(selectIsSyncing);
    const pendingCount = useSyncStore(selectPendingCount);

    return (
      <div>
        {isSyncing && <span>Syncing...</span>}
        {pendingCount > 0 && (
          <span>{pendingCount} items pending</span>
        )}
      </div>
    );
  }
  */
}

/**
 * Example 6: Update sync status during sync operation
 */
export function SyncExample2() {
  /*
  import { useSyncStore } from '@/store';
  import { syncPendingReports } from '@/lib/offline/sync';

  function useSyncReports() {
    const setSyncing = useSyncStore((state) => state.setSyncing);
    const updateSyncStatus = useSyncStore((state) => state.updateSyncStatus);

    const sync = async () => {
      try {
        setSyncing(true);

        const result = await syncPendingReports();

        updateSyncStatus({
          pendingCount: result.failed,
          lastSyncAt: new Date().toISOString(),
          lastSyncError: null,
        });
      } catch (error) {
        updateSyncStatus({
          lastSyncError: error.message,
        });
      } finally {
        setSyncing(false);
      }
    };

    return { sync };
  }
  */
}

/**
 * Example 7: Manage sync queue
 */
export function SyncExample3() {
  /*
  import { useSyncStore } from '@/store';

  function SyncQueue() {
    const queueItems = useSyncStore((state) => state.queueItems);
    const removeFromQueue = useSyncStore((state) => state.removeFromQueue);

    return (
      <div>
        {queueItems.map((item) => (
          <div key={item.id}>
            {item.type} - Retry: {item.retryCount}
            <button onClick={() => removeFromQueue(item.id)}>Remove</button>
          </div>
        ))}
      </div>
    );
  }
  */
}

// ======================
// UI Store Examples
// ======================

/**
 * Example 8: Show toast notifications
 */
export function UIExample1() {
  /*
  import { showSuccessToast, showErrorToast } from '@/store';

  function FormComponent() {
    const handleSubmit = async (data) => {
      try {
        await saveData(data);
        showSuccessToast('Data saved successfully!');
      } catch (error) {
        showErrorToast('Failed to save data');
      }
    };

    return <form onSubmit={handleSubmit}>...</form>;
  }
  */
}

/**
 * Example 9: Render toasts
 */
export function UIExample2() {
  /*
  import { useUIStore, selectToasts } from '@/store';

  function ToastContainer() {
    const toasts = useUIStore(selectToasts);
    const removeToast = useUIStore((state) => state.removeToast);

    return (
      <div className="toast-container">
        {toasts.map((toast) => (
          <div key={toast.id} className={`toast toast-${toast.type}`}>
            {toast.message}
            <button onClick={() => removeToast(toast.id)}>×</button>
          </div>
        ))}
      </div>
    );
  }
  */
}

/**
 * Example 10: Manage modals
 */
export function UIExample3() {
  /*
  import { useUIStore } from '@/store';

  function App() {
    const openModal = useUIStore((state) => state.openModal);
    const closeModal = useUIStore((state) => state.closeModal);
    const modals = useUIStore((state) => state.modals);

    const handleOpenJobDetails = (jobId: string) => {
      openModal('JobDetails', { jobId });
    };

    return (
      <>
        <button onClick={() => handleOpenJobDetails('job-1')}>
          View Job
        </button>

        {modals.map((modal) => (
          <Modal key={modal.id} onClose={() => closeModal(modal.id)}>
            {modal.component === 'JobDetails' && (
              <JobDetails jobId={modal.props?.jobId} />
            )}
          </Modal>
        ))}
      </>
    );
  }
  */
}

/**
 * Example 11: Online/offline status
 */
export function UIExample4() {
  /*
  import { useUIStore, selectIsOnline } from '@/store';
  import { useEffect } from 'react';

  function OnlineStatusIndicator() {
    const isOnline = useUIStore(selectIsOnline);
    const setOnlineStatus = useUIStore((state) => state.setOnlineStatus);

    useEffect(() => {
      const handleOnline = () => setOnlineStatus(true);
      const handleOffline = () => setOnlineStatus(false);

      window.addEventListener('online', handleOnline);
      window.addEventListener('offline', handleOffline);

      return () => {
        window.removeEventListener('online', handleOnline);
        window.removeEventListener('offline', handleOffline);
      };
    }, [setOnlineStatus]);

    return (
      <div className={isOnline ? 'online' : 'offline'}>
        {isOnline ? '🟢 Online' : '🔴 Offline'}
      </div>
    );
  }
  */
}

/**
 * Example 12: Global loading state
 */
export function UIExample5() {
  /*
  import { useUIStore, selectGlobalLoading } from '@/store';

  function App() {
    const globalLoading = useUIStore(selectGlobalLoading);

    return (
      <>
        {globalLoading && <GlobalLoader />}
        <MainContent />
      </>
    );
  }

  // In an async operation
  import { useUIStore } from '@/store';

  async function performHeavyOperation() {
    const { setGlobalLoading } = useUIStore.getState();

    try {
      setGlobalLoading(true);
      await heavyTask();
    } finally {
      setGlobalLoading(false);
    }
  }
  */
}

/**
 * Example 13: PWA Install prompt
 */
export function UIExample6() {
  /*
  import { useUIStore } from '@/store';
  import { useEffect } from 'react';

  function PWAInstallPrompt() {
    const isVisible = useUIStore((state) => state.isInstallPromptVisible);
    const hidePrompt = useUIStore((state) => state.hideInstallPrompt);
    const setDeferredPrompt = useUIStore((state) => state.setDeferredPrompt);
    const deferredPrompt = useUIStore((state) => state.deferredPrompt);

    useEffect(() => {
      const handler = (e: any) => {
        e.preventDefault();
        setDeferredPrompt(e);
        // Optionally show prompt automatically
        // showInstallPrompt(e);
      };

      window.addEventListener('beforeinstallprompt', handler);
      return () => window.removeEventListener('beforeinstallprompt', handler);
    }, [setDeferredPrompt]);

    const handleInstall = async () => {
      if (!deferredPrompt) return;

      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;

      if (outcome === 'accepted') {
        console.log('PWA installed');
      }

      setDeferredPrompt(null);
      hidePrompt();
    };

    if (!isVisible) return null;

    return (
      <div className="install-prompt">
        <p>Install this app for offline access!</p>
        <button onClick={handleInstall}>Install</button>
        <button onClick={hidePrompt}>Later</button>
      </div>
    );
  }
  */
}

// ======================
// Combined Examples
// ======================

/**
 * Example 14: Combining multiple stores
 */
export function CombinedExample1() {
  /*
  import { useAuthStore, useSyncStore, useUIStore } from '@/store';
  import { showSuccessToast, showErrorToast } from '@/store';

  function Dashboard() {
    const currentMaster = useAuthStore((state) => state.currentMaster);
    const isOnline = useUIStore((state) => state.isOnline);
    const pendingCount = useSyncStore((state) => state.pendingCount);
    const isSyncing = useSyncStore((state) => state.isSyncing);

    const handleManualSync = async () => {
      if (!isOnline) {
        showErrorToast('Cannot sync while offline');
        return;
      }

      try {
        // Trigger sync
        await syncReports();
        showSuccessToast('Sync completed');
      } catch (error) {
        showErrorToast('Sync failed');
      }
    };

    return (
      <div>
        <h1>Welcome, {currentMaster?.name}</h1>

        <div className="status-bar">
          <span>{isOnline ? '🟢 Online' : '🔴 Offline'}</span>
          {pendingCount > 0 && <span>{pendingCount} pending</span>}
        </div>

        <button onClick={handleManualSync} disabled={isSyncing || !isOnline}>
          {isSyncing ? 'Syncing...' : 'Sync Now'}
        </button>
      </div>
    );
  }
  */
}

/**
 * Example 15: Store subscription (advanced)
 */
export function AdvancedExample1() {
  /*
  import { useEffect } from 'react';
  import { useSyncStore, showSuccessToast } from '@/store';

  function SyncNotifications() {
    useEffect(() => {
      // Subscribe to sync store changes
      const unsubscribe = useSyncStore.subscribe(
        (state) => state.pendingCount,
        (pendingCount, prevPendingCount) => {
          // Show notification when pending count drops to 0
          if (prevPendingCount > 0 && pendingCount === 0) {
            showSuccessToast('All items synced!');
          }
        }
      );

      return unsubscribe;
    }, []);

    return null;
  }
  */
}
