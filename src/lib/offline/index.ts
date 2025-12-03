/**
 * Offline-first operations
 * Centralized export for all offline functionality including:
 * - IndexedDB operations (Dexie)
 * - Caching operations for jobs, materials, and reports
 * - Sync orchestrator with exponential backoff
 */

// Database instance
export { db } from './db';

// Job operations
export {
  cacheJobs,
  getCachedJobs,
  getCachedJobById,
  getJobsByMasterId,
  getJobsByStatus,
  updateJobStatus,
  updateJob,
  getJobsByDateRange,
  deleteJob,
  clearJobsCache,
  getJobsCount,
} from './jobs';

// Material operations
export {
  cacheMaterials,
  getCachedMaterials,
  getCachedMaterialById,
  searchMaterialsByName,
  getMaterialsByIds,
  addMaterial,
  updateMaterial,
  deleteMaterial,
  clearMaterialsCache,
  getMaterialsCount,
  hasCachedMaterials,
} from './materials';

// Report operations
export {
  createReport,
  getReportById,
  getReportsByJobId,
  getReportsByMasterId,
  getReportsBySyncStatus,
  getPendingReports,
  getFailedReports,
  getReportsToSync,
  updateReportSyncStatus,
  updateReport,
  deleteReport,
  clearReportsCache,
  getReportsCount,
  getReportsCountBySyncStatus,
  getReportsSyncStats,
} from './reports';

// Sync orchestrator
export {
  syncPendingReports,
  syncPendingReportsBatch,
  getSyncStats,
  isOnline,
  syncIfOnline,
  setupAutoSync,
  calculateBackoffDelay,
  shouldRetryReport,
  SYNC_CONFIG,
  type SyncResult,
  type SyncOperationResult,
} from './sync';
