import { db } from './db'
import { Report, SyncStatus } from '@/types/report'
import { ReportFormData } from '@/lib/validation'

/**
 * Generate a unique ID for a new report
 * Uses timestamp + random string to ensure uniqueness
 */
function generateReportId(): string {
  return `report_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
}

/**
 * Create a new report with syncStatus 'pending'
 * @param jobId - Associated job ID
 * @param masterId - Technician ID
 * @param data - Report form data
 * @returns Promise with the created report
 */
export async function createReport(
  jobId: string,
  masterId: string,
  data: ReportFormData
): Promise<Report> {
  try {
    const report: Report = {
      id: generateReportId(),
      jobId,
      masterId,
      createdAt: new Date().toISOString(),
      description: data.description,
      materialsUsed: data.materialsUsed,
      photos: data.photos,
      syncStatus: 'pending',
      retryCount: 0,
      updatedAt: Date.now(),
    }

    await db.reports.add(report)
    return report
  } catch (error) {
    console.error('Error creating report:', error)
    throw new Error('Failed to create report')
  }
}

/**
 * Get a specific report by ID from IndexedDB
 * @param id - Report ID
 * @returns Promise with the report or undefined if not found
 */
export async function getReportById(id: string): Promise<Report | undefined> {
  try {
    return await db.reports.get(id)
  } catch (error) {
    console.error(`Error fetching report ${id}:`, error)
    throw new Error('Failed to fetch report')
  }
}

/**
 * Get all reports for a specific job
 * @param jobId - Job ID
 * @returns Promise with array of reports for the job
 */
export async function getReportsByJobId(jobId: string): Promise<Report[]> {
  try {
    return await db.reports.where('jobId').equals(jobId).toArray()
  } catch (error) {
    console.error(`Error fetching reports for job ${jobId}:`, error)
    throw new Error('Failed to fetch reports by job')
  }
}

/**
 * Get all reports created by a specific master (technician)
 * @param masterId - Master/Technician ID
 * @returns Promise with array of reports created by the master
 */
export async function getReportsByMasterId(
  masterId: string
): Promise<Report[]> {
  try {
    return await db.reports.where('masterId').equals(masterId).toArray()
  } catch (error) {
    console.error(`Error fetching reports for master ${masterId}:`, error)
    throw new Error('Failed to fetch reports by master')
  }
}

/**
 * Get reports filtered by sync status
 * @param syncStatus - Sync status ('pending' | 'synced' | 'failed')
 * @returns Promise with array of reports with the specified sync status
 */
export async function getReportsBySyncStatus(
  syncStatus: SyncStatus
): Promise<Report[]> {
  try {
    return await db.reports.where('syncStatus').equals(syncStatus).toArray()
  } catch (error) {
    console.error(`Error fetching reports with status ${syncStatus}:`, error)
    throw new Error('Failed to fetch reports by sync status')
  }
}

/**
 * Get all pending reports (syncStatus: 'pending')
 * Helper function for sync orchestrator
 * @returns Promise with array of pending reports
 */
export async function getPendingReports(): Promise<Report[]> {
  return getReportsBySyncStatus('pending')
}

/**
 * Get all failed reports (syncStatus: 'failed')
 * Helper function for sync orchestrator
 * @returns Promise with array of failed reports
 */
export async function getFailedReports(): Promise<Report[]> {
  return getReportsBySyncStatus('failed')
}

/**
 * Get all reports that need syncing (pending or failed)
 * @returns Promise with array of reports that need to be synced
 */
export async function getReportsToSync(): Promise<Report[]> {
  try {
    return await db.reports
      .where('syncStatus')
      .anyOf(['pending', 'failed'])
      .sortBy('updatedAt')
  } catch (error) {
    console.error('Error fetching reports to sync:', error)
    throw new Error('Failed to fetch reports to sync')
  }
}

/**
 * Metadata for sync status updates
 */
export interface SyncMetadata {
  retryCount?: number
  lastError?: string
  lastAttemptAt?: string
  serverUpdatedAt?: string
  serverId?: string
}

/**
 * Update report sync status with optional metadata
 * @param id - Report ID
 * @param syncStatus - New sync status
 * @param metadata - Optional metadata for conflict resolution and retry tracking
 * @returns Promise with the updated report or undefined if not found
 */
export async function updateReportSyncStatus(
  id: string,
  syncStatus: SyncStatus,
  metadata?: SyncMetadata
): Promise<Report | undefined> {
  try {
    const report = await db.reports.get(id)
    if (!report) {
      return undefined
    }

    const updatedReport: Report = {
      ...report,
      syncStatus,
      retryCount:
        metadata?.retryCount !== undefined
          ? metadata.retryCount
          : syncStatus === 'failed'
            ? report.retryCount + 1
            : report.retryCount,
      updatedAt: Date.now(),
      // Add conflict resolution metadata
      ...(metadata?.lastError && { lastError: metadata.lastError }),
      ...(metadata?.lastAttemptAt && { lastAttemptAt: metadata.lastAttemptAt }),
      ...(metadata?.serverUpdatedAt && {
        serverUpdatedAt: metadata.serverUpdatedAt,
      }),
      ...(metadata?.serverId && { serverId: metadata.serverId }),
    }

    await db.reports.put(updatedReport)
    return updatedReport
  } catch (error) {
    console.error(`Error updating report ${id} sync status:`, error)
    throw new Error('Failed to update report sync status')
  }
}

/**
 * Update report data
 * @param id - Report ID
 * @param updates - Partial report object with fields to update
 * @returns Promise with the updated report or undefined if not found
 */
export async function updateReport(
  id: string,
  updates: Partial<Omit<Report, 'id' | 'createdAt'>>
): Promise<Report | undefined> {
  try {
    const report = await db.reports.get(id)
    if (!report) {
      return undefined
    }

    const updatedReport: Report = {
      ...report,
      ...updates,
      updatedAt: Date.now(),
    }

    await db.reports.put(updatedReport)
    return updatedReport
  } catch (error) {
    console.error(`Error updating report ${id}:`, error)
    throw new Error('Failed to update report')
  }
}

/**
 * Delete a report from IndexedDB
 * @param id - Report ID
 * @returns Promise that resolves when the report is deleted
 */
export async function deleteReport(id: string): Promise<void> {
  try {
    await db.reports.delete(id)
  } catch (error) {
    console.error(`Error deleting report ${id}:`, error)
    throw new Error('Failed to delete report')
  }
}

/**
 * Clear all reports from IndexedDB
 * @returns Promise that resolves when all reports are cleared
 */
export async function clearReportsCache(): Promise<void> {
  try {
    await db.reports.clear()
  } catch (error) {
    console.error('Error clearing reports cache:', error)
    throw new Error('Failed to clear reports cache')
  }
}

/**
 * Get the total count of reports
 * @returns Promise with the count of reports
 */
export async function getReportsCount(): Promise<number> {
  try {
    return await db.reports.count()
  } catch (error) {
    console.error('Error counting reports:', error)
    throw new Error('Failed to count reports')
  }
}

/**
 * Get count of reports by sync status
 * @param syncStatus - Sync status to count
 * @returns Promise with the count of reports with specified status
 */
export async function getReportsCountBySyncStatus(
  syncStatus: SyncStatus
): Promise<number> {
  try {
    return await db.reports.where('syncStatus').equals(syncStatus).count()
  } catch (error) {
    console.error('Error counting reports by status:', error)
    throw new Error('Failed to count reports by status')
  }
}

/**
 * Get sync statistics for reports
 * @returns Promise with object containing counts for each sync status
 */
export async function getReportsSyncStats(): Promise<{
  pending: number
  synced: number
  failed: number
  total: number
}> {
  try {
    const [pending, synced, failed, total] = await Promise.all([
      getReportsCountBySyncStatus('pending'),
      getReportsCountBySyncStatus('synced'),
      getReportsCountBySyncStatus('failed'),
      getReportsCount(),
    ])

    return { pending, synced, failed, total }
  } catch (error) {
    console.error('Error fetching reports sync stats:', error)
    throw new Error('Failed to fetch reports sync stats')
  }
}
