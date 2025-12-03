import { useEffect } from 'react';
import { useUIStore } from '@/store';

/**
 * useOnlineStatus Hook
 *
 * Monitors network connectivity and updates UI store.
 * Automatically triggers sync when coming back online.
 *
 * @returns {boolean} isOnline - Current online status
 */

export function useOnlineStatus() {
  const isOnline = useUIStore((state) => state.isOnline);
  const setOnlineStatus = useUIStore((state) => state.setOnlineStatus);

  useEffect(() => {
    // Set initial status
    setOnlineStatus(navigator.onLine);

    // Handle online event
    const handleOnline = () => {
      console.log('📡 Network: Online');
      setOnlineStatus(true);

      // Dispatch custom event for sync to listen to
      window.dispatchEvent(new CustomEvent('app-online'));
    };

    // Handle offline event
    const handleOffline = () => {
      console.log('📡 Network: Offline');
      setOnlineStatus(false);

      // Dispatch custom event
      window.dispatchEvent(new CustomEvent('app-offline'));
    };

    // Add event listeners
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Cleanup
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [setOnlineStatus]);

  return isOnline;
}

/**
 * useNetworkStatus Hook
 *
 * Enhanced version with network information API.
 * Returns detailed network status including connection type.
 */

export interface NetworkStatus {
  isOnline: boolean;
  effectiveType?: string; // '4g', '3g', '2g', 'slow-2g'
  downlink?: number; // Mbps
  rtt?: number; // Round trip time in ms
  saveData?: boolean; // Data saver mode
}

export function useNetworkStatus(): NetworkStatus {
  const isOnline = useOnlineStatus();

  useEffect(() => {
    // Network Information API (experimental)
    const connection =
      (navigator as any).connection ||
      (navigator as any).mozConnection ||
      (navigator as any).webkitConnection;

    if (connection) {
      const handleChange = () => {
        console.log('Network type changed:', connection.effectiveType);
      };

      connection.addEventListener('change', handleChange);

      return () => {
        connection.removeEventListener('change', handleChange);
      };
    }
  }, []);

  // Get connection info if available
  const connection =
    (navigator as any).connection ||
    (navigator as any).mozConnection ||
    (navigator as any).webkitConnection;

  return {
    isOnline,
    effectiveType: connection?.effectiveType,
    downlink: connection?.downlink,
    rtt: connection?.rtt,
    saveData: connection?.saveData,
  };
}
