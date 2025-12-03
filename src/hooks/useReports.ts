import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { reportsApi } from '@/lib/api';
import { db } from '@/lib/offline/db';
import { Report } from '@/types/report';
import { useOnlineStatus } from './useOnlineStatus';
import { showSuccessToast, showErrorToast } from '@/store';
import { useSyncStore } from '@/store';
import { v4 as uuidv4 } from 'uuid';

/**
 * useReports Hook
 *
 * Get all reports for a specific master.
 */

export function useReports(masterId: string | null) {
  const isOnline = useOnlineStatus();

  return useQuery({
    queryKey: ['reports', masterId],
    queryFn: async () => {
      if (!masterId) {
        return [];
      }

      // Load from cache first
      const cachedReports = await db.reports
        .where('masterId')
        .equals(masterId)
        .toArray();

      console.log(`📦 Loaded ${cachedReports.length} reports from cache`);

      // If online, fetch fresh data
      if (isOnline) {
        try {
          const { data: freshReports } = await reportsApi.getByMasterId(
            masterId
          );
          console.log(`🌐 Fetched ${freshReports.length} reports from API`);

          // Update cache
          await db.reports.bulkPut(freshReports);

          return freshReports;
        } catch (error) {
          console.warn('Failed to fetch reports, using cache:', error);
          return cachedReports;
        }
      }

      return cachedReports;
    },
    enabled: !!masterId,
    staleTime: 5 * 60 * 1000,
  });
}

/**
 * useReportsByJob Hook
 *
 * Get reports for a specific job.
 */

export function useReportsByJob(jobId: string | null) {
  const isOnline = useOnlineStatus();

  return useQuery({
    queryKey: ['reports', 'job', jobId],
    queryFn: async () => {
      if (!jobId) {
        return [];
      }

      // Load from cache
      const cachedReports = await db.reports
        .where('jobId')
        .equals(jobId)
        .toArray();

      if (isOnline) {
        try {
          const { data: freshReports } = await reportsApi.getByJobId(jobId);

          // Update cache
          await db.reports.bulkPut(freshReports);

          return freshReports;
        } catch (error) {
          return cachedReports;
        }
      }

      return cachedReports;
    },
    enabled: !!jobId,
  });
}

/**
 * useCreateReport Hook - Optimistic Updates
 *
 * Creates a new report with:
 * - Immediate UI update (optimistic)
 * - Local save to IndexedDB
 * - Background sync to API if online
 * - Automatic job status update
 */

interface CreateReportData {
  jobId: string;
  masterId: string;
  description: string;
  materialsUsed: { materialId: string; quantity: number }[];
  photos: string[];
}

export function useCreateReport() {
  const queryClient = useQueryClient();
  const isOnline = useOnlineStatus();
  const addToQueue = useSyncStore((state) => state.addToQueue);
  const setPendingCount = useSyncStore((state) => state.setPendingCount);

  return useMutation({
    mutationFn: async (reportData: CreateReportData) => {
      // Create report object
      const report: Report = {
        id: uuidv4(),
        ...reportData,
        createdAt: new Date().toISOString(),
        syncStatus: 'pending',
        retryCount: 0,
        updatedAt: Date.now(),
      };

      console.log('📝 Creating report:', report.id);

      // 1. Save to IndexedDB FIRST (guarantees data safety)
      await db.reports.add(report);
      console.log('✅ Report saved to IndexedDB');

      // 2. Update job status locally
      await db.jobs.update(report.jobId, {
        status: 'completed',
        updatedAt: Date.now(),
      });
      console.log('✅ Job status updated locally');

      // 3. If online, try to sync immediately
      if (isOnline) {
        try {
          const { data: syncedReport } = await reportsApi.create({
            jobId: report.jobId,
            masterId: report.masterId,
            createdAt: report.createdAt,
            description: report.description,
            materialsUsed: report.materialsUsed,
            photos: report.photos,
          });

          console.log('✅ Report synced to API');

          // Update to synced status
          await db.reports.update(report.id, {
            syncStatus: 'synced',
            updatedAt: Date.now(),
          });

          return { ...report, syncStatus: 'synced' as const };
        } catch (error) {
          console.warn('⚠️ Failed to sync report, will retry later:', error);

          // Add to sync queue
          addToQueue({
            id: report.id,
            type: 'report',
            timestamp: Date.now(),
            retryCount: 0,
          });

          // Update pending count
          const pendingReports = await db.reports
            .where('syncStatus')
            .equals('pending')
            .count();
          setPendingCount(pendingReports);

          return report; // Still pending
        }
      } else {
        console.log('📴 Offline - report queued for sync');

        // Add to sync queue
        addToQueue({
          id: report.id,
          type: 'report',
          timestamp: Date.now(),
          retryCount: 0,
        });

        // Update pending count
        const pendingReports = await db.reports
          .where('syncStatus')
          .equals('pending')
          .count();
        setPendingCount(pendingReports);
      }

      return report;
    },

    // Optimistic update
    onMutate: async (newReport) => {
      // Cancel outgoing queries
      await queryClient.cancelQueries({ queryKey: ['reports'] });
      await queryClient.cancelQueries({ queryKey: ['jobs'] });

      // Snapshot previous values
      const previousReports = queryClient.getQueryData<Report[]>([
        'reports',
        newReport.masterId,
      ]);

      // Optimistically add new report to cache
      const optimisticReport: Report = {
        id: uuidv4(),
        ...newReport,
        createdAt: new Date().toISOString(),
        syncStatus: 'pending',
        retryCount: 0,
        updatedAt: Date.now(),
      };

      queryClient.setQueryData<Report[]>(
        ['reports', newReport.masterId],
        (old) => (old ? [...old, optimisticReport] : [optimisticReport])
      );

      return { previousReports, optimisticReport };
    },

    onSuccess: (data, variables) => {
      console.log('✅ Report created successfully:', data.id);
      showSuccessToast(
        data.syncStatus === 'synced'
          ? 'Report created and synced!'
          : 'Report saved locally, will sync when online'
      );

      // Invalidate jobs to show updated status
      queryClient.invalidateQueries({ queryKey: ['jobs'] });
      queryClient.invalidateQueries({ queryKey: ['job', variables.jobId] });
    },

    onError: (error, variables, context) => {
      console.error('Failed to create report:', error);

      // Restore previous state
      if (context?.previousReports) {
        queryClient.setQueryData(
          ['reports', variables.masterId],
          context.previousReports
        );
      }

      showErrorToast('Failed to create report');
    },

    onSettled: (data, error, variables) => {
      // Refetch to ensure consistency
      queryClient.invalidateQueries({
        queryKey: ['reports', variables.masterId],
      });
      queryClient.invalidateQueries({
        queryKey: ['reports', 'job', variables.jobId],
      });
    },
  });
}

/**
 * usePendingReports Hook
 *
 * Get all reports that need to be synced.
 */

export function usePendingReports() {
  return useQuery({
    queryKey: ['reports', 'pending'],
    queryFn: async () => {
      const pending = await db.reports
        .where('syncStatus')
        .equals('pending')
        .or('syncStatus')
        .equals('failed')
        .toArray();

      return pending;
    },
    refetchInterval: 10000, // Refetch every 10 seconds
  });
}

/**
 * useReportStats Hook
 *
 * Get report statistics for a master.
 */

export function useReportStats(masterId: string | null) {
  return useQuery({
    queryKey: ['reports', 'stats', masterId],
    queryFn: async () => {
      if (!masterId) {
        return {
          total: 0,
          synced: 0,
          pending: 0,
          failed: 0,
        };
      }

      const allReports = await db.reports
        .where('masterId')
        .equals(masterId)
        .toArray();

      return {
        total: allReports.length,
        synced: allReports.filter((r) => r.syncStatus === 'synced').length,
        pending: allReports.filter((r) => r.syncStatus === 'pending').length,
        failed: allReports.filter((r) => r.syncStatus === 'failed').length,
      };
    },
    enabled: !!masterId,
  });
}
