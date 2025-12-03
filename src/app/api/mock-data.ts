import { Job } from '@/types/job';
import { Report } from '@/types/report';
import { Material } from '@/types/material';
import { Master } from '@/types/master';

/**
 * Mock Data Store - Singleton Pattern
 *
 * This ensures all API routes share the same data instance
 */
class MockDataStore {
  private static instance: MockDataStore;

  public masters: Master[] = [
    { id: 'master-1', name: 'Андрей Иванов' },
    { id: 'master-2', name: 'Дмитрий Петров' },
    { id: 'master-3', name: 'Сергей Смирнов' },
  ];

  public materials: Material[] = [
    { id: 'mat-1', name: 'Кабель ВВГ 3x2.5', unit: 'м' },
    { id: 'mat-2', name: 'Автоматический выключатель 16А', unit: 'шт' },
    { id: 'mat-3', name: 'Розетка накладная', unit: 'шт' },
    { id: 'mat-4', name: 'Выключатель одноклавишный', unit: 'шт' },
    { id: 'mat-5', name: 'Распределительная коробка', unit: 'шт' },
    { id: 'mat-6', name: 'Гофра ПВХ 20мм', unit: 'м' },
    { id: 'mat-7', name: 'Клеммник WAGO 3-контактный', unit: 'шт' },
    { id: 'mat-8', name: 'Изолента ПВХ', unit: 'рулон' },
    { id: 'mat-9', name: 'Светильник LED 36W', unit: 'шт' },
    { id: 'mat-10', name: 'Труба металлорукав', unit: 'м' },
  ];

  public jobs: Job[] = [
    {
      id: 'job-1',
      title: 'Установка розеток на кухне',
      description:
        'Установить 3 новые розетки на кухне. Клиент просит расположить их над столешницей.',
      address: 'г. Москва, ул. Ленина, д. 10, кв. 25',
      customerName: 'Иванова Мария Петровна',
      customerPhone: '+7 (915) 123-45-67',
      scheduledAt: new Date().toISOString(),
      status: 'new',
      masterId: 'master-1',
      updatedAt: Date.now(),
    },
    {
      id: 'job-2',
      title: 'Замена автоматов в щитке',
      description:
        'Заменить старые автоматические выключатели на новые. Щиток находится в прихожей.',
      address: 'г. Москва, проспект Мира, д. 45, кв. 8',
      customerName: 'Петров Александр Сергеевич',
      customerPhone: '+7 (916) 234-56-78',
      scheduledAt: new Date(Date.now() + 3600000).toISOString(), // +1 hour
      status: 'new',
      masterId: 'master-1',
      updatedAt: Date.now(),
    },
    {
      id: 'job-3',
      title: 'Монтаж светильников в гостиной',
      description:
        'Установить 4 встраиваемых LED светильника в подвесной потолок гостиной.',
      address: 'г. Москва, ул. Тверская, д. 15, кв. 42',
      customerName: 'Сидорова Елена Владимировна',
      customerPhone: '+7 (917) 345-67-89',
      scheduledAt: new Date(Date.now() + 7200000).toISOString(), // +2 hours
      status: 'in_progress',
      masterId: 'master-1',
      updatedAt: Date.now(),
    },
    {
      id: 'job-4',
      title: 'Прокладка кабеля к кондиционеру',
      description:
        'Проложить электрический кабель от щитка до места установки кондиционера в спальне.',
      address: 'г. Москва, Ленинский проспект, д. 78, кв. 15',
      customerName: 'Козлов Игорь Николаевич',
      customerPhone: '+7 (918) 456-78-90',
      scheduledAt: new Date(Date.now() - 86400000).toISOString(), // -1 day
      status: 'completed',
      masterId: 'master-1',
      updatedAt: Date.now(),
    },
    {
      id: 'job-5',
      title: 'Ремонт выключателя в ванной',
      description:
        'Заменить неисправный выключатель. Клиент жалуется на искрение.',
      address: 'г. Москва, ул. Арбат, д. 22, кв. 33',
      customerName: 'Новикова Анна Дмитриевна',
      customerPhone: '+7 (919) 567-89-01',
      scheduledAt: new Date(Date.now() + 10800000).toISOString(), // +3 hours
      status: 'new',
      masterId: 'master-2',
      updatedAt: Date.now(),
    },
  ];

  public reports: Report[] = [
    {
      id: 'report-1',
      jobId: 'job-4',
      masterId: 'master-1',
      createdAt: new Date(Date.now() - 86400000).toISOString(),
      description:
        'Проложен кабель ВВГ 3x2.5 от щитка до места установки кондиционера. Кабель уложен в гофру и закреплен. Установлен автоматический выключатель 16А в щитке.',
      materialsUsed: [
        { materialId: 'mat-1', quantity: 15 },
        { materialId: 'mat-2', quantity: 1 },
        { materialId: 'mat-6', quantity: 15 },
      ],
      photos: [],
      syncStatus: 'synced',
      retryCount: 0,
      updatedAt: Date.now() - 86400000,
    },
  ];

  private constructor() {
    // Private constructor for singleton
  }

  public static getInstance(): MockDataStore {
    if (!MockDataStore.instance) {
      MockDataStore.instance = new MockDataStore();
    }
    return MockDataStore.instance;
  }

  // Helper methods
  public addJob(job: Job): Job {
    this.jobs.push(job);
    return job;
  }

  public updateJob(id: string, data: Partial<Job>): Job | null {
    const index = this.jobs.findIndex((j) => j.id === id);
    if (index === -1) return null;
    this.jobs[index] = { ...this.jobs[index], ...data, updatedAt: Date.now() };
    return this.jobs[index];
  }

  public addReport(report: Report): Report {
    this.reports.push(report);
    return report;
  }

  public getJobsByMasterId(masterId: string): Job[] {
    return this.jobs.filter((job) => job.masterId === masterId);
  }

  public getReportsByJobId(jobId: string): Report[] {
    return this.reports.filter((report) => report.jobId === jobId);
  }

  public getReportsByMasterId(masterId: string): Report[] {
    return this.reports.filter((report) => report.masterId === masterId);
  }
}

// Use global to persist data between hot reloads in development
declare global {
  var mockDataStore: MockDataStore | undefined;
}

// Export singleton instance - use global in dev to persist between hot reloads
const store = global.mockDataStore || MockDataStore.getInstance();

if (process.env.NODE_ENV !== 'production') {
  global.mockDataStore = store;
}

// Export data arrays for direct access (backwards compatibility)
export const mockMasters = store.masters;
export const mockMaterials = store.materials;
export const mockJobs = store.jobs;
export const mockReports = store.reports;

// Export helper functions
export const addJob = (job: Job) => store.addJob(job);
export const updateJob = (id: string, data: Partial<Job>) =>
  store.updateJob(id, data);
export const addReport = (report: Report) => store.addReport(report);
export const getJobsByMasterId = (masterId: string) =>
  store.getJobsByMasterId(masterId);
export const getReportsByJobId = (jobId: string) =>
  store.getReportsByJobId(jobId);
export const getReportsByMasterId = (masterId: string) =>
  store.getReportsByMasterId(masterId);
