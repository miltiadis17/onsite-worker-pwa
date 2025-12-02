import Dexie, { Table } from 'dexie';
import { Job } from '@/types/job';
import { Report } from '@/types/report';
import { Material } from '@/types/material';

export class OnSiteWorkerDB extends Dexie {
  jobs!: Table<Job>;
  reports!: Table<Report>;
  materials!: Table<Material>;

  constructor() {
    super('OnSiteWorkerDB');
    this.version(1).stores({
      jobs: 'id, masterId, status, scheduledAt',
      reports: 'id, jobId, masterId, syncStatus, updatedAt',
      materials: 'id, name',
    });
  }
}

export const db = new OnSiteWorkerDB();
