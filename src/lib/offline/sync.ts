import {
  getReportsToSync,
  updateReportSyncStatus,
  getReportsSyncStats,
} from './reports';
import { Report } from '@/types/report';

/**
 * Sync configuration constants
 */
export const SYNC_CONFIG = {
  MAX_RETRIES: 5,
  BASE_DELAY: 1000, // 1 second
} as const;

/**
 * Result of a single report sync attempt
 */
export interface SyncResult {
  reportId: string;
  success: boolean;
  error?: string;
  retryCount: number;
}

/**
 * Overall sync operation results
 */
export interface SyncOperationResult {
  totalAttempted: number;
  successful: number;
  failed: number;
  skipped: number;
  results: SyncResult[];
}

/**
 * Calculate exponential backoff delay
 * Formula: BASE_DELAY * 2^retryCount
 * @param retryCount - Number of previous retry attempts
 * @returns Delay in milliseconds
 */
export function calculateBackoffDelay(retryCount: number): number {
  return SYNC_CONFIG.BASE_DELAY * Math.pow(2, retryCount);
}

/**
 * Check if a report should be retried based on retry count
 * @param report - Report to check
 * @returns True if report should be retried, false if max retries exceeded
 */
export function shouldRetryReport(report: Report): boolean {
  return report.retryCount < SYNC_CONFIG.MAX_RETRIES;
}

/**
 * Sleep for a specified duration (used for backoff delays)
 * @param ms - Milliseconds to sleep
 * @returns Promise that resolves after the delay
 */
function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Sync a single report to the server
 * This is a placeholder that should be replaced with actual API call
 * @param report - Report to sync
 * @returns Promise with sync result
 */
async function syncReportToServer(report: Report): Promise<SyncResult> {
  try {
    // TODO: Replace with actual API call using axios
    // Example:
    // const response = await axios.post('/api/reports', {
    //   jobId: report.jobId,
    //   masterId: report.masterId,
    //   description: report.description,
    //   materialsUsed: report.materialsUsed,
    //   photos: report.photos,
    // });

    // For now, simulate API call
    await sleep(100);

    // Simulate 80% success rate for testing
    const success = Math.random() > 0.2;

    if (success) {
      await updateReportSyncStatus(report.id, 'synced');
      return {
        reportId: report.id,
        success: true,
        retryCount: report.retryCount,
      };
    } else {
      throw new Error('Simulated API failure');
    }
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : 'Unknown error';

    // Update sync status to failed and increment retry count
    await updateReportSyncStatus(report.id, 'failed');

    return {
      reportId: report.id,
      success: false,
      error: errorMessage,
      retryCount: report.retryCount,
    };
  }
}

/**
 * Sync a single report with exponential backoff
 * Applies backoff delay before attempting sync if this is a retry
 * @param report - Report to sync
 * @returns Promise with sync result
 */
async function syncReportWithBackoff(report: Report): Promise<SyncResult> {
  // Apply exponential backoff delay for retries
  if (report.retryCount > 0) {
    const delay = calculateBackoffDelay(report.retryCount);
    console.log(
      `Applying backoff delay of ${delay}ms for report ${report.id} (retry ${report.retryCount})`
    );
    await sleep(delay);
  }

  return syncReportToServer(report);
}

/**
 * Sync all pending and failed reports to the server
 * Main sync orchestrator function
 * @returns Promise with sync operation results
 */
export async function syncPendingReports(): Promise<SyncOperationResult> {
  try {
    // Get all reports that need syncing
    const reportsToSync = await getReportsToSync();

    const results: SyncResult[] = [];
    let successful = 0;
    let failed = 0;
    let skipped = 0;

    // Process each report
    for (const report of reportsToSync) {
      // Check if report has exceeded max retries
      if (!shouldRetryReport(report)) {
        console.log(
          `Skipping report ${report.id} - max retries (${SYNC_CONFIG.MAX_RETRIES}) exceeded`
        );
        skipped++;
        results.push({
          reportId: report.id,
          success: false,
          error: 'Max retries exceeded',
          retryCount: report.retryCount,
        });
        continue;
      }

      // Attempt to sync the report with exponential backoff
      const result = await syncReportWithBackoff(report);
      results.push(result);

      if (result.success) {
        successful++;
      } else {
        failed++;
      }
    }

    const operationResult: SyncOperationResult = {
      totalAttempted: reportsToSync.length,
      successful,
      failed,
      skipped,
      results,
    };

    console.log('Sync operation completed:', operationResult);
    return operationResult;
  } catch (error) {
    console.error('Error during sync operation:', error);
    throw new Error('Sync operation failed');
  }
}

/**
 * Sync reports in batches with a maximum batch size
 * Useful for processing large numbers of pending reports
 * @param batchSize - Maximum number of reports to sync in one batch
 * @returns Promise with sync operation results
 */
export async function syncPendingReportsBatch(
  batchSize: number = 10
): Promise<SyncOperationResult> {
  try {
    const reportsToSync = await getReportsToSync();
    const batch = reportsToSync.slice(0, batchSize);

    const results: SyncResult[] = [];
    let successful = 0;
    let failed = 0;
    let skipped = 0;

    for (const report of batch) {
      if (!shouldRetryReport(report)) {
        skipped++;
        results.push({
          reportId: report.id,
          success: false,
          error: 'Max retries exceeded',
          retryCount: report.retryCount,
        });
        continue;
      }

      const result = await syncReportWithBackoff(report);
      results.push(result);

      if (result.success) {
        successful++;
      } else {
        failed++;
      }
    }

    return {
      totalAttempted: batch.length,
      successful,
      failed,
      skipped,
      results,
    };
  } catch (error) {
    console.error('Error during batch sync operation:', error);
    throw new Error('Batch sync operation failed');
  }
}

/**
 * Get current sync statistics
 * @returns Promise with sync statistics
 */
export async function getSyncStats() {
  return getReportsSyncStats();
}

/**
 * Check if device is online
 * @returns True if device has network connection
 */
export function isOnline(): boolean {
  return typeof navigator !== 'undefined' && navigator.onLine;
}

/**
 * Sync reports if device is online
 * Wrapper function that checks connectivity before syncing
 * @returns Promise with sync operation results or null if offline
 */
export async function syncIfOnline(): Promise<SyncOperationResult | null> {
  if (!isOnline()) {
    console.log('Device is offline, skipping sync');
    return null;
  }

  return syncPendingReports();
}

/**
 * Setup automatic sync on network reconnection
 * Registers event listener for online event
 * @param callback - Optional callback to execute after sync
 */
export function setupAutoSync(
  callback?: (result: SyncOperationResult) => void
): () => void {
  const handleOnline = async () => {
    console.log('Network connection restored, triggering sync');
    try {
      const result = await syncPendingReports();
      callback?.(result);
    } catch (error) {
      console.error('Auto-sync failed:', error);
    }
  };

  if (typeof window !== 'undefined') {
    window.addEventListener('online', handleOnline);

    // Return cleanup function
    return () => {
      window.removeEventListener('online', handleOnline);
    };
  }

  return () => {};
}
