export interface Job {
  id: string;
  title: string;
  description: string;
  address: string;
  customerName: string;
  customerPhone?: string;
  scheduledAt: string;
  status: 'new' | 'in_progress' | 'completed';
  masterId: string;
  updatedAt: number;
}

export type JobStatus = Job['status'];
