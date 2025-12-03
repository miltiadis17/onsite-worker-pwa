import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { jobsApi } from '@/lib/api';
import { db } from '@/lib/offline/db';
import { Job, JobStatus } from '@/types/job';
import { useOnlineStatus } from './useOnlineStatus';
import { showSuccessToast, showErrorToast } from '@/store';

/**
 * useJobs Hook - Cache-First Strategy
 *
 * 1. Always load from IndexedDB first (instant UI)
 * 2. If online, fetch fresh data from API in background
 * 3. Update IndexedDB with fresh data
 * 4. Return merged/latest data
 *
 * @param masterId - ID of the master (technician)
 * @returns Query result with jobs data
 */

export function useJobs(masterId: string | null) {
  const isOnline = useOnlineStatus();

  return useQuery({
    queryKey: ['jobs', masterId],
    queryFn: async () => {
      if (!masterId) {
        return [];
      }

      // 1. ALWAYS read from cache first (instant UI)
      const cachedJobs = await db.jobs
        .where('masterId')
        .equals(masterId)
        .toArray();

      console.log(`📦 Loaded ${cachedJobs.length} jobs from cache`);

      // 2. If online, fetch fresh data in background
      if (isOnline) {
        try {
          const { data: freshJobs } = await jobsApi.getAll(masterId);
          console.log(`🌐 Fetched ${freshJobs.length} jobs from API`);

          // 3. Update cache with fresh data
          await db.jobs.bulkPut(freshJobs);
          console.log('✅ Cache updated with fresh jobs');

          return freshJobs;
        } catch (error) {
          // Network error - return cached data
          console.warn('⚠️ Failed to fetch fresh jobs, using cache:', error);
          return cachedJobs;
        }
      }

      // Offline - return cached data
      console.log('📴 Offline mode - using cached jobs');
      return cachedJobs;
    },
    enabled: !!masterId, // Only run if masterId is provided
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 30 * 60 * 1000, // 30 minutes
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
  });
}

/**
 * useJob Hook - Single Job by ID
 *
 * Cache-first strategy for single job.
 */

export function useJob(jobId: string | null) {
  const isOnline = useOnlineStatus();

  return useQuery({
    queryKey: ['job', jobId],
    queryFn: async () => {
      if (!jobId) {
        return null;
      }

      // Try cache first
      const cachedJob = await db.jobs.get(jobId);

      if (isOnline) {
        try {
          const { data: freshJob } = await jobsApi.getById(jobId);

          // Update cache
          await db.jobs.put(freshJob);

          return freshJob;
        } catch (error) {
          console.warn('Failed to fetch job, using cache:', error);
          return cachedJob || null;
        }
      }

      return cachedJob || null;
    },
    enabled: !!jobId,
    staleTime: 5 * 60 * 1000,
  });
}

/**
 * useUpdateJobStatus Hook
 *
 * Update job status with optimistic updates.
 */

export function useUpdateJobStatus() {
  const queryClient = useQueryClient();
  const isOnline = useOnlineStatus();

  return useMutation({
    mutationFn: async ({
      jobId,
      status,
    }: {
      jobId: string;
      status: JobStatus;
    }) => {
      // Update IndexedDB first
      await db.jobs.update(jobId, { status, updatedAt: Date.now() });

      // If online, try to sync with API
      if (isOnline) {
        const { data } = await jobsApi.updateStatus(jobId, status);
        return data;
      }

      // Return updated job from cache
      const updatedJob = await db.jobs.get(jobId);
      return updatedJob!;
    },

    // Optimistic update
    onMutate: async ({ jobId, status }) => {
      // Cancel outgoing queries
      await queryClient.cancelQueries({ queryKey: ['jobs'] });
      await queryClient.cancelQueries({ queryKey: ['job', jobId] });

      // Snapshot previous values
      const previousJobs = queryClient.getQueryData<Job[]>(['jobs']);
      const previousJob = queryClient.getQueryData<Job>(['job', jobId]);

      // Optimistically update cache
      queryClient.setQueryData<Job[]>(['jobs'], (old) =>
        old?.map((job) =>
          job.id === jobId ? { ...job, status, updatedAt: Date.now() } : job
        )
      );

      queryClient.setQueryData<Job>(['job', jobId], (old) =>
        old ? { ...old, status, updatedAt: Date.now() } : old
      );

      return { previousJobs, previousJob };
    },

    onSuccess: (data, variables) => {
      console.log(`✅ Job ${variables.jobId} status updated to ${variables.status}`);
      showSuccessToast('Job status updated');
    },

    // Rollback on error
    onError: (error, variables, context) => {
      console.error('Failed to update job status:', error);

      // Restore previous state
      if (context?.previousJobs) {
        queryClient.setQueryData(['jobs'], context.previousJobs);
      }
      if (context?.previousJob) {
        queryClient.setQueryData(['job', variables.jobId], context.previousJob);
      }

      showErrorToast('Failed to update job status');
    },

    onSettled: (data, error, variables) => {
      // Refetch to ensure consistency
      queryClient.invalidateQueries({ queryKey: ['jobs'] });
      queryClient.invalidateQueries({ queryKey: ['job', variables.jobId] });
    },
  });
}

/**
 * useJobsByStatus Hook
 *
 * Filter jobs by status from cache.
 */

export function useJobsByStatus(
  masterId: string | null,
  status: JobStatus | null
) {
  const { data: allJobs, ...rest } = useJobs(masterId);

  const filteredJobs = status
    ? allJobs?.filter((job) => job.status === status)
    : allJobs;

  return {
    data: filteredJobs,
    ...rest,
  };
}

/**
 * useTodayJobs Hook
 *
 * Get jobs scheduled for today.
 */

export function useTodayJobs(masterId: string | null) {
  const { data: allJobs, ...rest } = useJobs(masterId);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const todayJobs = allJobs?.filter((job) => {
    const scheduledDate = new Date(job.scheduledAt);
    return scheduledDate >= today && scheduledDate < tomorrow;
  });

  return {
    data: todayJobs,
    ...rest,
  };
}
