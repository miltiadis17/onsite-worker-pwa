export interface Report {
  id: string;
  jobId: string;
  masterId: string;
  createdAt: string;
  description: string;
  materialsUsed: {
    materialId: string;
    quantity: number;
  }[];
  photos: string[];
  syncStatus: 'pending' | 'synced' | 'failed';
  retryCount: number;
  updatedAt: number;
}

export type SyncStatus = Report['syncStatus'];
