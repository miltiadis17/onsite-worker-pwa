import { apiClient } from './client';
import { Job, JobStatus } from '@/types/job';

export const jobsApi = {
  /**
   * Get all jobs for a specific master
   */
  getAll: (masterId: string) =>
    apiClient.get<Job[]>('/jobs', { params: { masterId } }),

  /**
   * Get a single job by ID
   */
  getById: (id: string) => apiClient.get<Job>(`/jobs/${id}`),

  /**
   * Update job status
   */
  updateStatus: (id: string, status: JobStatus) =>
    apiClient.patch<Job>(`/jobs/${id}`, { status }),

  /**
   * Update entire job
   */
  update: (id: string, data: Partial<Job>) =>
    apiClient.patch<Job>(`/jobs/${id}`, data),
};
