/**
 * API Usage Examples
 *
 * This file demonstrates how to use the API functions in your React components
 * or server-side code.
 */

import { jobsApi, reportsApi, materialsApi, mastersApi } from './index';

// ======================
// Jobs API Examples
// ======================

/**
 * Example 1: Fetch all jobs for a specific master
 */
export async function fetchMasterJobs(masterId: string) {
  try {
    const { data: jobs } = await jobsApi.getAll(masterId);
    console.log('Jobs:', jobs);
    return jobs;
  } catch (error) {
    console.error('Failed to fetch jobs:', error);
    throw error;
  }
}

/**
 * Example 2: Get a single job by ID
 */
export async function fetchJobDetails(jobId: string) {
  try {
    const { data: job } = await jobsApi.getById(jobId);
    console.log('Job details:', job);
    return job;
  } catch (error) {
    console.error('Failed to fetch job details:', error);
    throw error;
  }
}

/**
 * Example 3: Update job status
 */
export async function startJob(jobId: string) {
  try {
    const { data: updatedJob } = await jobsApi.updateStatus(
      jobId,
      'in_progress'
    );
    console.log('Job started:', updatedJob);
    return updatedJob;
  } catch (error) {
    console.error('Failed to start job:', error);
    throw error;
  }
}

/**
 * Example 4: Update multiple job fields
 */
export async function updateJobFields(jobId: string) {
  try {
    const { data: updatedJob } = await jobsApi.update(jobId, {
      status: 'completed',
      description: 'Updated description',
    });
    console.log('Job updated:', updatedJob);
    return updatedJob;
  } catch (error) {
    console.error('Failed to update job:', error);
    throw error;
  }
}

// ======================
// Reports API Examples
// ======================

/**
 * Example 5: Create a new report
 */
export async function createJobReport(jobId: string, masterId: string) {
  try {
    const { data: report } = await reportsApi.create({
      jobId,
      masterId,
      createdAt: new Date().toISOString(),
      description: 'Установлены 3 розетки над столешницей на кухне.',
      materialsUsed: [
        { materialId: 'mat-3', quantity: 3 },
        { materialId: 'mat-1', quantity: 5 },
        { materialId: 'mat-7', quantity: 3 },
      ],
      photos: [],
    });
    console.log('Report created:', report);
    return report;
  } catch (error) {
    console.error('Failed to create report:', error);
    throw error;
  }
}

/**
 * Example 6: Get reports for a specific job
 */
export async function fetchJobReports(jobId: string) {
  try {
    const { data: reports } = await reportsApi.getByJobId(jobId);
    console.log('Job reports:', reports);
    return reports;
  } catch (error) {
    console.error('Failed to fetch job reports:', error);
    throw error;
  }
}

/**
 * Example 7: Get all reports for a master
 */
export async function fetchMasterReports(masterId: string) {
  try {
    const { data: reports } = await reportsApi.getByMasterId(masterId);
    console.log('Master reports:', reports);
    return reports;
  } catch (error) {
    console.error('Failed to fetch master reports:', error);
    throw error;
  }
}

/**
 * Example 8: Get a single report by ID
 */
export async function fetchReportDetails(reportId: string) {
  try {
    const { data: report } = await reportsApi.getById(reportId);
    console.log('Report details:', report);
    return report;
  } catch (error) {
    console.error('Failed to fetch report details:', error);
    throw error;
  }
}

// ======================
// Materials API Examples
// ======================

/**
 * Example 9: Fetch all materials
 */
export async function fetchAllMaterials() {
  try {
    const { data: materials } = await materialsApi.getAll();
    console.log('Materials:', materials);
    return materials;
  } catch (error) {
    console.error('Failed to fetch materials:', error);
    throw error;
  }
}

/**
 * Example 10: Get a single material by ID
 */
export async function fetchMaterialDetails(materialId: string) {
  try {
    const { data: material } = await materialsApi.getById(materialId);
    console.log('Material details:', material);
    return material;
  } catch (error) {
    console.error('Failed to fetch material details:', error);
    throw error;
  }
}

// ======================
// Masters API Examples
// ======================

/**
 * Example 11: Fetch all masters
 */
export async function fetchAllMasters() {
  try {
    const { data: masters } = await mastersApi.getAll();
    console.log('Masters:', masters);
    return masters;
  } catch (error) {
    console.error('Failed to fetch masters:', error);
    throw error;
  }
}

/**
 * Example 12: Get a single master by ID
 */
export async function fetchMasterDetails(masterId: string) {
  try {
    const { data: master } = await mastersApi.getById(masterId);
    console.log('Master details:', master);
    return master;
  } catch (error) {
    console.error('Failed to fetch master details:', error);
    throw error;
  }
}

// ======================
// React Component Examples
// ======================

/**
 * Example 13: Using in a React component with async/await
 */
export function JobListComponentExample() {
  /*
  import { jobsApi } from '@/lib/api';
  import { useEffect, useState } from 'react';

  function JobsList({ masterId }: { masterId: string }) {
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
      async function loadJobs() {
        try {
          setLoading(true);
          const { data } = await jobsApi.getAll(masterId);
          setJobs(data);
        } catch (err) {
          setError(err.message);
        } finally {
          setLoading(false);
        }
      }

      loadJobs();
    }, [masterId]);

    if (loading) return <div>Loading...</div>;
    if (error) return <div>Error: {error}</div>;

    return (
      <div>
        {jobs.map(job => (
          <div key={job.id}>{job.title}</div>
        ))}
      </div>
    );
  }
  */
}

/**
 * Example 14: Using with TanStack Query (recommended approach)
 */
export function JobsQueryExample() {
  /*
  import { useQuery } from '@tanstack/react-query';
  import { jobsApi } from '@/lib/api';

  function useJobs(masterId: string) {
    return useQuery({
      queryKey: ['jobs', masterId],
      queryFn: async () => {
        const { data } = await jobsApi.getAll(masterId);
        return data;
      },
      staleTime: 5 * 60 * 1000, // 5 minutes
    });
  }

  function JobsList({ masterId }: { masterId: string }) {
    const { data: jobs, isLoading, error } = useJobs(masterId);

    if (isLoading) return <div>Loading...</div>;
    if (error) return <div>Error: {error.message}</div>;

    return (
      <div>
        {jobs?.map(job => (
          <div key={job.id}>{job.title}</div>
        ))}
      </div>
    );
  }
  */
}

/**
 * Example 15: Creating a report with TanStack Query mutation
 */
export function CreateReportMutationExample() {
  /*
  import { useMutation, useQueryClient } from '@tanstack/react-query';
  import { reportsApi } from '@/lib/api';

  function useCreateReport() {
    const queryClient = useQueryClient();

    return useMutation({
      mutationFn: (reportData) => reportsApi.create(reportData),
      onSuccess: (response) => {
        // Invalidate and refetch jobs
        queryClient.invalidateQueries({ queryKey: ['jobs'] });
        console.log('Report created:', response.data);
      },
      onError: (error) => {
        console.error('Failed to create report:', error);
      },
    });
  }

  function ReportForm({ jobId, masterId }: { jobId: string; masterId: string }) {
    const createReport = useCreateReport();

    const handleSubmit = (formData) => {
      createReport.mutate({
        jobId,
        masterId,
        description: formData.description,
        materialsUsed: formData.materials,
        photos: formData.photos,
        createdAt: new Date().toISOString(),
      });
    };

    return <form onSubmit={handleSubmit}>...</form>;
  }
  */
}

// ======================
// Error Handling Examples
// ======================

/**
 * Example 16: Proper error handling with type guards
 */
export async function robustFetchJob(jobId: string) {
  try {
    const { data: job } = await jobsApi.getById(jobId);
    return { success: true, data: job };
  } catch (error: any) {
    // Handle Axios errors
    if (error.response) {
      // Server responded with error status
      return {
        success: false,
        error: {
          status: error.response.status,
          message: error.response.data?.error || 'Server error',
        },
      };
    } else if (error.request) {
      // Request was made but no response (offline)
      return {
        success: false,
        error: {
          status: 0,
          message: 'Network error - you may be offline',
        },
      };
    } else {
      // Something else happened
      return {
        success: false,
        error: {
          status: -1,
          message: error.message || 'Unknown error',
        },
      };
    }
  }
}

/**
 * Example 17: Offline-first approach
 */
export function OfflineFirstExample() {
  /*
  import { jobsApi } from '@/lib/api';
  import { db } from '@/lib/offline/db';

  async function fetchJobsWithCache(masterId: string) {
    // 1. Always load from cache first (instant UI)
    const cachedJobs = await db.jobs
      .where('masterId')
      .equals(masterId)
      .toArray();

    // 2. Try to fetch fresh data if online
    try {
      const { data: freshJobs } = await jobsApi.getAll(masterId);

      // 3. Update cache
      await db.jobs.bulkPut(freshJobs);

      return freshJobs;
    } catch (error) {
      // Network error - return cached data
      console.log('Using cached data due to network error');
      return cachedJobs;
    }
  }
  */
}
