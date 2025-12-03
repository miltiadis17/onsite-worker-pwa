import {
  getReportsToSync,
  updateReportSyncStatus,
  getReportsSyncStats,
} from './reports'
import { Report } from '@/types/report'

/**
 * Sync configuration constants
 */
export const SYNC_CONFIG = {
  MAX_RETRIES: 5,
  BASE_DELAY: 1000, // 1 second
  MAX_DELAY: 60000, // 60 seconds (cap for exponential backoff)
  JITTER_FACTOR: 0.1, // Add 10% random jitter to prevent thundering herd
} as const

/**
 * Result of a single report sync attempt
 */
export interface SyncResult {
  reportId: string
  success: boolean
  error?: string
  retryCount: number
}

/**
 * Overall sync operation results
 */
export interface SyncOperationResult {
  totalAttempted: number
  successful: number
  failed: number
  skipped: number
  results: SyncResult[]
}

/**
 * Calculate exponential backoff delay with jitter
 * Formula: min(MAX_DELAY, BASE_DELAY * 2^retryCount) * (1 ± JITTER_FACTOR)
 * Jitter helps prevent thundering herd problem
 * @param retryCount - Number of previous retry attempts
 * @returns Delay in milliseconds
 */
export function calculateBackoffDelay(retryCount: number): number {
  // Calculate base exponential delay
  const exponentialDelay = SYNC_CONFIG.BASE_DELAY * Math.pow(2, retryCount)

  // Cap at maximum delay
  const cappedDelay = Math.min(exponentialDelay, SYNC_CONFIG.MAX_DELAY)

  // Add random jitter (±10%)
  const jitter = cappedDelay * SYNC_CONFIG.JITTER_FACTOR
  const randomJitter = Math.random() * jitter * 2 - jitter

  return Math.round(cappedDelay + randomJitter)
}

/**
 * Check if a report should be retried based on retry count
 * @param report - Report to check
 * @returns True if report should be retried, false if max retries exceeded
 */
export function shouldRetryReport(report: Report): boolean {
  return report.retryCount < SYNC_CONFIG.MAX_RETRIES
}

/**
 * Sleep for a specified duration (used for backoff delays)
 * @param ms - Milliseconds to sleep
 * @returns Promise that resolves after the delay
 */
function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}

/**
 * Sync a single report to the server with conflict resolution
 * Implements last-write-wins strategy for conflict resolution
 * @param report - Report to sync
 * @returns Promise with sync result
 */
async function syncReportToServer(report: Report): Promise<SyncResult> {
  try {
    // Prepare payload with timestamp for conflict resolution
    const payload = {
      id: report.id,
      jobId: report.jobId,
      masterId: report.masterId,
      description: report.description,
      materialsUsed: report.materialsUsed,
      photos: report.photos,
      createdAt: report.createdAt,
      updatedAt: new Date().toISOString(), // Last-write timestamp
    }

    // Make API call
    const response = await fetch('/api/reports', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    })

    if (!response.ok) {
      // Handle specific HTTP errors
      if (response.status === 409) {
        // Conflict detected - server has newer version
        // With last-write-wins, we still try to overwrite
        console.warn(
          `Conflict detected for report ${report.id}, applying last-write-wins`
        )
        // In MVP, we accept the conflict and mark as synced
        // In production, you might want to merge or show UI
      } else if (response.status >= 500) {
        // Server error - should retry
        throw new Error(`Server error: ${response.status}`)
      } else if (response.status >= 400) {
        // Client error - don't retry
        throw new Error(`Client error: ${response.status}`)
      }
    }

    const data = await response.json()

    // Update local record with server response (including server timestamp)
    await updateReportSyncStatus(report.id, 'synced', {
      serverUpdatedAt: data.updatedAt,
      serverId: data.id,
    })

    return {
      reportId: report.id,
      success: true,
      retryCount: report.retryCount,
    }
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : 'Unknown error'

    console.error(
      `Failed to sync report ${report.id} (attempt ${report.retryCount + 1}/${SYNC_CONFIG.MAX_RETRIES}):`,
      errorMessage
    )

    // Increment retry count and update status
    const newRetryCount = report.retryCount + 1
    await updateReportSyncStatus(report.id, 'failed', {
      retryCount: newRetryCount,
      lastError: errorMessage,
      lastAttemptAt: new Date().toISOString(),
    })

    return {
      reportId: report.id,
      success: false,
      error: errorMessage,
      retryCount: newRetryCount,
    }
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
    const delay = calculateBackoffDelay(report.retryCount)
    console.log(
      `Applying backoff delay of ${delay}ms for report ${report.id} (retry ${report.retryCount})`
    )
    await sleep(delay)
  }

  return syncReportToServer(report)
}

/**
 * Sync all pending and failed reports to the server
 * Main sync orchestrator function
 * @returns Promise with sync operation results
 */
export async function syncPendingReports(): Promise<SyncOperationResult> {
  try {
    // Get all reports that need syncing
    const reportsToSync = await getReportsToSync()

    const results: SyncResult[] = []
    let successful = 0
    let failed = 0
    let skipped = 0

    // Process each report
    for (const report of reportsToSync) {
      // Check if report has exceeded max retries
      if (!shouldRetryReport(report)) {
        console.log(
          `Skipping report ${report.id} - max retries (${SYNC_CONFIG.MAX_RETRIES}) exceeded`
        )
        skipped++
        results.push({
          reportId: report.id,
          success: false,
          error: 'Max retries exceeded',
          retryCount: report.retryCount,
        })
        continue
      }

      // Attempt to sync the report with exponential backoff
      const result = await syncReportWithBackoff(report)
      results.push(result)

      if (result.success) {
        successful++
      } else {
        failed++
      }
    }

    const operationResult: SyncOperationResult = {
      totalAttempted: reportsToSync.length,
      successful,
      failed,
      skipped,
      results,
    }

    console.log('Sync operation completed:', operationResult)
    return operationResult
  } catch (error) {
    console.error('Error during sync operation:', error)
    throw new Error('Sync operation failed')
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
    const reportsToSync = await getReportsToSync()
    const batch = reportsToSync.slice(0, batchSize)

    const results: SyncResult[] = []
    let successful = 0
    let failed = 0
    let skipped = 0

    for (const report of batch) {
      if (!shouldRetryReport(report)) {
        skipped++
        results.push({
          reportId: report.id,
          success: false,
          error: 'Max retries exceeded',
          retryCount: report.retryCount,
        })
        continue
      }

      const result = await syncReportWithBackoff(report)
      results.push(result)

      if (result.success) {
        successful++
      } else {
        failed++
      }
    }

    return {
      totalAttempted: batch.length,
      successful,
      failed,
      skipped,
      results,
    }
  } catch (error) {
    console.error('Error during batch sync operation:', error)
    throw new Error('Batch sync operation failed')
  }
}

/**
 * Get current sync statistics
 * @returns Promise with sync statistics
 */
export async function getSyncStats() {
  return getReportsSyncStats()
}

/**
 * Check if device is online
 * @returns True if device has network connection
 */
export function isOnline(): boolean {
  return typeof navigator !== 'undefined' && navigator.onLine
}

/**
 * Sync reports if device is online
 * Wrapper function that checks connectivity before syncing
 * @returns Promise with sync operation results or null if offline
 */
export async function syncIfOnline(): Promise<SyncOperationResult | null> {
  if (!isOnline()) {
    console.log('Device is offline, skipping sync')
    return null
  }

  return syncPendingReports()
}

/**
 * Register Background Sync for offline data synchronization
 * Uses Background Sync API when available, falls back to manual sync
 * @returns Promise that resolves when sync is registered
 */
export async function registerBackgroundSync(): Promise<void> {
  // Check if service worker and background sync are supported
  if (
    typeof window === 'undefined' ||
    !('serviceWorker' in navigator) ||
    !('sync' in ServiceWorkerRegistration.prototype)
  ) {
    console.log('Background Sync not supported, using fallback')
    return
  }

  try {
    const registration = await navigator.serviceWorker.ready

    // Register a sync event
    await registration.sync.register('sync-reports')
    console.log('Background sync registered successfully')
  } catch (error) {
    console.error('Failed to register background sync:', error)
    // Fall back to manual sync
    await syncIfOnline()
  }
}

/**
 * Setup automatic sync on network reconnection
 * Registers event listener for online event and uses Background Sync API when available
 * @param callback - Optional callback to execute after sync
 */
export function setupAutoSync(
  callback?: (result: SyncOperationResult) => void
): () => void {
  const handleOnline = async () => {
    console.log('Network connection restored, triggering sync')

    // Dispatch custom event for UI updates
    window.dispatchEvent(new Event('app-online'))

    try {
      // Try to use Background Sync API first
      if (
        'serviceWorker' in navigator &&
        'sync' in ServiceWorkerRegistration.prototype
      ) {
        await registerBackgroundSync()
      } else {
        // Fall back to immediate sync
        const result = await syncPendingReports()
        callback?.(result)
      }
    } catch (error) {
      console.error('Auto-sync failed:', error)
    }
  }

  const handleOffline = () => {
    console.log('Network connection lost')
    window.dispatchEvent(new Event('app-offline'))
  }

  if (typeof window !== 'undefined') {
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    // Return cleanup function
    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }

  return () => {}
}

/**
 * Manually trigger sync (useful for testing or manual sync button)
 * @returns Promise with sync operation results
 */
export async function triggerManualSync(): Promise<SyncOperationResult | null> {
  if (!isOnline()) {
    console.warn('Cannot sync while offline')
    return null
  }

  console.log('Manual sync triggered')
  return syncPendingReports()
}
