/**
 * Service Worker Background Sync Handler
 *
 * Handles background sync events when network is restored.
 * This file should be imported in your main service worker.
 */

/* global self, caches, fetch */

/**
 * Handle sync event
 * @param {SyncEvent} event
 */
function handleSync(event) {
  console.log('[SW] Sync event received:', event.tag)

  if (event.tag === 'sync-reports') {
    event.waitUntil(syncPendingReports())
  }
}

/**
 * Sync pending reports to server
 * @returns {Promise<void>}
 */
async function syncPendingReports() {
  try {
    console.log('[SW] Starting background sync for reports')

    // Open IndexedDB to get pending reports
    const db = await openDatabase()
    const reports = await getPendingReports(db)

    console.log(`[SW] Found ${reports.length} reports to sync`)

    if (reports.length === 0) {
      return
    }

    // Sync each report
    let successCount = 0
    let failCount = 0

    for (const report of reports) {
      try {
        await syncReport(report)
        successCount++
      } catch (error) {
        console.error(`[SW] Failed to sync report ${report.id}:`, error)
        failCount++
      }
    }

    console.log(
      `[SW] Background sync completed: ${successCount} succeeded, ${failCount} failed`
    )

    // Show notification if some succeeded
    if (successCount > 0) {
      await showSyncNotification(successCount)
    }
  } catch (error) {
    console.error('[SW] Background sync failed:', error)
    throw error
  }
}

/**
 * Open IndexedDB database
 * @returns {Promise<IDBDatabase>}
 */
function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = self.indexedDB.open('onsite-worker-db', 1)

    request.onsuccess = () => {
      resolve(request.result)
    }

    request.onerror = () => {
      reject(request.error)
    }

    request.onupgradeneeded = event => {
      const db = event.target.result

      // Create reports store if it doesn't exist
      if (!db.objectStoreNames.contains('reports')) {
        db.createObjectStore('reports', { keyPath: 'id' })
      }
    }
  })
}

/**
 * Get pending reports from IndexedDB
 * @param {IDBDatabase} db
 * @returns {Promise<Array>}
 */
function getPendingReports(db) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(['reports'], 'readonly')
    const store = transaction.objectStore('reports')
    const request = store.getAll()

    request.onsuccess = () => {
      const allReports = request.result
      const pending = allReports.filter(
        r => r.syncStatus === 'pending' || r.syncStatus === 'failed'
      )
      resolve(pending)
    }

    request.onerror = () => {
      reject(request.error)
    }
  })
}

/**
 * Sync a single report to the server
 * @param {Object} report
 * @returns {Promise<void>}
 */
async function syncReport(report) {
  const response = await fetch('/api/reports', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      id: report.id,
      jobId: report.jobId,
      masterId: report.masterId,
      description: report.description,
      materialsUsed: report.materialsUsed,
      photos: report.photos,
      createdAt: report.createdAt,
      updatedAt: new Date().toISOString(),
    }),
  })

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${response.statusText}`)
  }

  // Update sync status in IndexedDB
  const db = await openDatabase()
  await updateReportStatus(db, report.id, 'synced')
}

/**
 * Update report sync status in IndexedDB
 * @param {IDBDatabase} db
 * @param {string} reportId
 * @param {string} status
 * @returns {Promise<void>}
 */
function updateReportStatus(db, reportId, status) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(['reports'], 'readwrite')
    const store = transaction.objectStore('reports')
    const getRequest = store.get(reportId)

    getRequest.onsuccess = () => {
      const report = getRequest.result
      if (report) {
        report.syncStatus = status
        report.updatedAt = Date.now()

        const putRequest = store.put(report)
        putRequest.onsuccess = () => resolve()
        putRequest.onerror = () => reject(putRequest.error)
      } else {
        resolve() // Report not found, skip
      }
    }

    getRequest.onerror = () => {
      reject(getRequest.error)
    }
  })
}

/**
 * Show sync notification to user
 * @param {number} count
 * @returns {Promise<void>}
 */
async function showSyncNotification(count) {
  if (!self.registration.showNotification) {
    return
  }

  const title = 'Sync Complete'
  const body = `${count} report${count > 1 ? 's' : ''} synced successfully`

  await self.registration.showNotification(title, {
    body,
    icon: '/icons/icon-192x192.svg',
    badge: '/icons/icon-72x72.svg',
    tag: 'sync-complete',
    requireInteraction: false,
  })
}

// Export handler for use in main service worker
if (typeof self !== 'undefined') {
  self.addEventListener('sync', handleSync)
}

// For use in main SW file
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { handleSync }
}
