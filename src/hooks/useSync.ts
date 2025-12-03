import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useEffect, useCallback } from 'react'
import { db } from '@/lib/offline/db'
import { reportsApi } from '@/lib/api'
import { useSyncStore } from '@/store'
import { useOnlineStatus } from './useOnlineStatus'
import { showSuccessToast, showErrorToast, showInfoToast } from '@/store'

/**
 * Sync Result Interface
 */

interface SyncResult {
  success: number
  failed: number
  total: number
}

/**
 * syncPendingReports - Core sync function
 *
 * Syncs all pending and failed reports to the API.
 * Updates job statuses and sync store.
 */

async function syncPendingReports(): Promise<SyncResult> {
  console.log('🔄 Starting sync of pending reports...')

  // Get all pending and failed reports
  const pendingReports = await db.reports
    .where('syncStatus')
    .equals('pending')
    .or('syncStatus')
    .equals('failed')
    .toArray()

  if (pendingReports.length === 0) {
    console.log('✅ No reports to sync')
    return { success: 0, failed: 0, total: 0 }
  }

  console.log(`📋 Found ${pendingReports.length} reports to sync`)

  let successCount = 0
  let failedCount = 0

  for (const report of pendingReports) {
    try {
      // Attempt to send to API
      await reportsApi.create({
        jobId: report.jobId,
        masterId: report.masterId,
        createdAt: report.createdAt,
        description: report.description,
        materialsUsed: report.materialsUsed,
        photos: report.photos,
      })

      // Success - mark as synced
      await db.reports.update(report.id, {
        syncStatus: 'synced',
        retryCount: 0,
        updatedAt: Date.now(),
      })

      console.log(`✅ Report ${report.id} synced successfully`)
      successCount++
    } catch (error) {
      // Failed - increment retry count
      const newRetryCount = report.retryCount + 1

      await db.reports.update(report.id, {
        syncStatus: 'failed',
        retryCount: newRetryCount,
        updatedAt: Date.now(),
      })

      console.error(`❌ Failed to sync report ${report.id}:`, error)
      failedCount++
    }
  }

  return {
    success: successCount,
    failed: failedCount,
    total: pendingReports.length,
  }
}

/**
 * useSync Hook
 *
 * Manages manual and automatic synchronization.
 */

export function useSync() {
  const queryClient = useQueryClient()
  const isOnline = useOnlineStatus()

  const setSyncing = useSyncStore(state => state.setSyncing)
  const updateSyncStatus = useSyncStore(state => state.updateSyncStatus)

  const syncMutation = useMutation({
    mutationFn: syncPendingReports,

    onMutate: () => {
      setSyncing(true)
      console.log('🔄 Sync started...')
    },

    onSuccess: result => {
      console.log('✅ Sync completed:', result)

      // Update sync store
      updateSyncStatus({
        pendingCount: result.failed,
        lastSyncAt: new Date().toISOString(),
        lastSyncError: null,
      })

      // Show appropriate toast
      if (result.success > 0 && result.failed === 0) {
        showSuccessToast(`${result.success} reports synced successfully`)
      } else if (result.success > 0 && result.failed > 0) {
        showInfoToast(
          `${result.success} synced, ${result.failed} failed. Will retry later.`
        )
      } else if (result.failed > 0) {
        showErrorToast(`Failed to sync ${result.failed} reports`)
      }

      // Invalidate queries to refresh UI
      queryClient.invalidateQueries({ queryKey: ['reports'] })
      queryClient.invalidateQueries({ queryKey: ['jobs'] })
    },

    onError: error => {
      console.error('❌ Sync error:', error)

      updateSyncStatus({
        lastSyncError: error instanceof Error ? error.message : 'Sync failed',
      })

      showErrorToast('Sync failed. Will retry automatically.')
    },

    onSettled: () => {
      setSyncing(false)
    },
  })

  // Manual sync trigger
  const triggerSync = useCallback(() => {
    if (!isOnline) {
      showErrorToast('Cannot sync while offline')
      return
    }

    if (syncMutation.isPending) {
      console.log('Sync already in progress')
      return
    }

    syncMutation.mutate()
  }, [isOnline, syncMutation])

  return {
    sync: triggerSync,
    isSyncing: syncMutation.isPending,
    lastResult: syncMutation.data,
    error: syncMutation.error,
  }
}

/**
 * useAutoSync Hook
 *
 * Automatically syncs when coming back online.
 * Should be used once in the app root.
 */

export function useAutoSync(enabled: boolean = true) {
  const { sync } = useSync()
  const isOnline = useOnlineStatus()

  useEffect(() => {
    if (!enabled) return

    // Sync when coming online
    const handleOnline = () => {
      console.log('📡 Back online - triggering auto-sync')
      // Delay sync by 1 second to ensure connection is stable
      setTimeout(() => {
        sync()
      }, 1000)
    }

    window.addEventListener('app-online', handleOnline)

    return () => {
      window.removeEventListener('app-online', handleOnline)
    }
  }, [sync, enabled])

  useEffect(() => {
    if (!enabled) return

    // Also sync on initial mount if online
    if (isOnline) {
      console.log('📡 Initial sync check...')
      // Delay to allow data to load
      setTimeout(() => {
        sync()
      }, 2000)
    }
  }, [enabled]) // Only on mount or when enabled changes

  return null
}

/**
 * useSyncInterval Hook
 *
 * Periodically syncs in the background when online.
 * Useful for long-running sessions.
 */

export function useSyncInterval(intervalMs: number = 5 * 60 * 1000) {
  const { sync } = useSync()
  const isOnline = useOnlineStatus()
  const isSyncing = useSyncStore(state => state.isSyncing)

  useEffect(() => {
    // If intervalMs is 0 or negative, disable interval sync
    if (intervalMs <= 0) return
    if (!isOnline || isSyncing) {
      return
    }

    const interval = setInterval(() => {
      console.log('⏰ Periodic sync triggered')
      sync()
    }, intervalMs)

    return () => clearInterval(interval)
  }, [isOnline, isSyncing, sync, intervalMs])

  return null
}

/**
 * useSyncStatus Hook
 *
 * Get current sync status from store.
 */

export function useSyncStatus() {
  const isSyncing = useSyncStore(state => state.isSyncing)
  const pendingCount = useSyncStore(state => state.pendingCount)
  const failedCount = useSyncStore(state => state.failedCount)
  const lastSyncAt = useSyncStore(state => state.lastSyncAt)
  const lastSyncError = useSyncStore(state => state.lastSyncError)

  return {
    isSyncing,
    pendingCount,
    failedCount,
    lastSyncAt,
    lastSyncError,
    hasPending: pendingCount > 0 || failedCount > 0,
  }
}

/**
 * useRetryFailedReports Hook
 *
 * Retry only failed reports.
 */

export function useRetryFailedReports() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async () => {
      const failedReports = await db.reports
        .where('syncStatus')
        .equals('failed')
        .toArray()

      if (failedReports.length === 0) {
        return { success: 0, failed: 0, total: 0 }
      }

      let successCount = 0
      let failedCount = 0

      for (const report of failedReports) {
        try {
          await reportsApi.create({
            jobId: report.jobId,
            masterId: report.masterId,
            createdAt: report.createdAt,
            description: report.description,
            materialsUsed: report.materialsUsed,
            photos: report.photos,
          })

          await db.reports.update(report.id, {
            syncStatus: 'synced',
            retryCount: 0,
            updatedAt: Date.now(),
          })

          successCount++
        } catch (error) {
          failedCount++
        }
      }

      return {
        success: successCount,
        failed: failedCount,
        total: failedReports.length,
      }
    },

    onSuccess: result => {
      if (result.success > 0) {
        showSuccessToast(`Retried ${result.success} failed reports`)
      }

      queryClient.invalidateQueries({ queryKey: ['reports'] })
    },
  })
}
