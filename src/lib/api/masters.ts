import { apiClient } from './client';
import { Master } from '@/types/master';

export const mastersApi = {
  /**
   * Get all masters (technicians)
   */
  getAll: () => apiClient.get<Master[]>('/masters'),

  /**
   * Get a single master by ID
   */
  getById: (id: string) => apiClient.get<Master>(`/masters/${id}`),
};
