import { apiClient } from './client';
import { Report } from '@/types/report';

export type CreateReportPayload = Omit<
  Report,
  'id' | 'syncStatus' | 'retryCount' | 'updatedAt'
>;

export const reportsApi = {
  /**
   * Create a new report
   */
  create: (report: CreateReportPayload) =>
    apiClient.post<Report>('/reports', report),

  /**
   * Get reports by job ID
   */
  getByJobId: (jobId: string) =>
    apiClient.get<Report[]>('/reports', { params: { jobId } }),

  /**
   * Get reports by master ID
   */
  getByMasterId: (masterId: string) =>
    apiClient.get<Report[]>('/reports', { params: { masterId } }),

  /**
   * Get a single report by ID
   */
  getById: (id: string) => apiClient.get<Report>(`/reports/${id}`),
};
