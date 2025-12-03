import { apiClient } from './client';
import { Material } from '@/types/material';

export const materialsApi = {
  /**
   * Get all materials
   */
  getAll: () => apiClient.get<Material[]>('/materials'),

  /**
   * Get a single material by ID
   */
  getById: (id: string) => apiClient.get<Material>(`/materials/${id}`),
};
