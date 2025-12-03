import { db } from './db';
import { Job, JobStatus } from '@/types/job';

/**
 * Cache jobs from API to IndexedDB
 * @param jobs - Array of jobs to cache
 * @returns Promise with the number of jobs cached
 */
export async function cacheJobs(jobs: Job[]): Promise<number> {
  try {
    await db.jobs.bulkPut(jobs);
    return jobs.length;
  } catch (error) {
    console.error('Error caching jobs:', error);
    throw new Error('Failed to cache jobs');
  }
}

/**
 * Get all cached jobs from IndexedDB
 * @returns Promise with array of all jobs
 */
export async function getCachedJobs(): Promise<Job[]> {
  try {
    return await db.jobs.toArray();
  } catch (error) {
    console.error('Error fetching cached jobs:', error);
    throw new Error('Failed to fetch cached jobs');
  }
}

/**
 * Get a specific job by ID from IndexedDB
 * @param id - Job ID
 * @returns Promise with the job or undefined if not found
 */
export async function getCachedJobById(id: string): Promise<Job | undefined> {
  try {
    return await db.jobs.get(id);
  } catch (error) {
    console.error(`Error fetching job ${id}:`, error);
    throw new Error('Failed to fetch job');
  }
}

/**
 * Get jobs filtered by master (technician) ID
 * @param masterId - Master/Technician ID
 * @returns Promise with array of jobs for the specified master
 */
export async function getJobsByMasterId(masterId: string): Promise<Job[]> {
  try {
    return await db.jobs.where('masterId').equals(masterId).toArray();
  } catch (error) {
    console.error(`Error fetching jobs for master ${masterId}:`, error);
    throw new Error('Failed to fetch jobs by master');
  }
}

/**
 * Get jobs filtered by status
 * @param status - Job status ('new' | 'in_progress' | 'completed')
 * @returns Promise with array of jobs with the specified status
 */
export async function getJobsByStatus(status: JobStatus): Promise<Job[]> {
  try {
    return await db.jobs.where('status').equals(status).toArray();
  } catch (error) {
    console.error(`Error fetching jobs with status ${status}:`, error);
    throw new Error('Failed to fetch jobs by status');
  }
}

/**
 * Update job status in IndexedDB
 * @param id - Job ID
 * @param status - New status
 * @returns Promise with the updated job or undefined if not found
 */
export async function updateJobStatus(
  id: string,
  status: JobStatus
): Promise<Job | undefined> {
  try {
    const job = await db.jobs.get(id);
    if (!job) {
      return undefined;
    }

    const updatedJob: Job = {
      ...job,
      status,
      updatedAt: Date.now(),
    };

    await db.jobs.put(updatedJob);
    return updatedJob;
  } catch (error) {
    console.error(`Error updating job ${id} status:`, error);
    throw new Error('Failed to update job status');
  }
}

/**
 * Update a job in IndexedDB
 * @param id - Job ID
 * @param updates - Partial job object with fields to update
 * @returns Promise with the updated job or undefined if not found
 */
export async function updateJob(
  id: string,
  updates: Partial<Omit<Job, 'id'>>
): Promise<Job | undefined> {
  try {
    const job = await db.jobs.get(id);
    if (!job) {
      return undefined;
    }

    const updatedJob: Job = {
      ...job,
      ...updates,
      updatedAt: Date.now(),
    };

    await db.jobs.put(updatedJob);
    return updatedJob;
  } catch (error) {
    console.error(`Error updating job ${id}:`, error);
    throw new Error('Failed to update job');
  }
}

/**
 * Get jobs scheduled for a specific date range
 * @param startDate - Start date (ISO string)
 * @param endDate - End date (ISO string)
 * @returns Promise with array of jobs scheduled in the date range
 */
export async function getJobsByDateRange(
  startDate: string,
  endDate: string
): Promise<Job[]> {
  try {
    return await db.jobs
      .where('scheduledAt')
      .between(startDate, endDate, true, true)
      .toArray();
  } catch (error) {
    console.error('Error fetching jobs by date range:', error);
    throw new Error('Failed to fetch jobs by date range');
  }
}

/**
 * Delete a job from IndexedDB
 * @param id - Job ID
 * @returns Promise that resolves when the job is deleted
 */
export async function deleteJob(id: string): Promise<void> {
  try {
    await db.jobs.delete(id);
  } catch (error) {
    console.error(`Error deleting job ${id}:`, error);
    throw new Error('Failed to delete job');
  }
}

/**
 * Clear all cached jobs from IndexedDB
 * @returns Promise that resolves when all jobs are cleared
 */
export async function clearJobsCache(): Promise<void> {
  try {
    await db.jobs.clear();
  } catch (error) {
    console.error('Error clearing jobs cache:', error);
    throw new Error('Failed to clear jobs cache');
  }
}

/**
 * Get the total count of cached jobs
 * @returns Promise with the count of jobs
 */
export async function getJobsCount(): Promise<number> {
  try {
    return await db.jobs.count();
  } catch (error) {
    console.error('Error counting jobs:', error);
    throw new Error('Failed to count jobs');
  }
}
