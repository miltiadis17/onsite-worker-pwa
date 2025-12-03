/**
 * Custom Hooks Barrel Export
 *
 * Central export point for all custom hooks.
 */

// Online Status
export {
  useOnlineStatus,
  useNetworkStatus,
  type NetworkStatus,
} from './useOnlineStatus';

// Jobs
export {
  useJobs,
  useJob,
  useUpdateJobStatus,
  useJobsByStatus,
  useTodayJobs,
} from './useJobs';

// Reports
export {
  useReports,
  useReportsByJob,
  useCreateReport,
  usePendingReports,
  useReportStats,
} from './useReports';

// Materials
export {
  useMaterials,
  useMaterial,
  useMaterialsByIds,
  useMaterialsLookup,
  useMaterialSearch,
  useMaterialsGrouped,
} from './useMaterials';

// Sync
export {
  useSync,
  useAutoSync,
  useSyncInterval,
  useSyncStatus,
  useRetryFailedReports,
} from './useSync';
