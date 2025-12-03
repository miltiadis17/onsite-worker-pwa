export interface Report {
  id: string
  jobId: string
  masterId: string
  createdAt: string
  description: string
  materialsUsed: {
    materialId: string
    quantity: number
  }[]
  photos: string[]
  syncStatus: 'pending' | 'synced' | 'failed'
  retryCount: number
  updatedAt: number
  // Conflict resolution and sync metadata
  lastError?: string
  lastAttemptAt?: string
  serverUpdatedAt?: string // Server's last update timestamp for conflict resolution
  serverId?: string // Server-generated ID (different from local ID)
}

export type SyncStatus = Report['syncStatus']
