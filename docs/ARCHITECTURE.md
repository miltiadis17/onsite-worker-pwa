# Architecture — On-Site Worker PWA

This document describes the technical architecture of the On-Site Worker application - an offline-first Progressive Web App for field technicians.

**Version:** 1.0
**Last Updated:** 2025-12-02
**Status:** Definitive architecture for MVP

---

## Table of Contents

1. [Technology Stack](#technology-stack)
2. [Architecture Decisions & Rationale](#architecture-decisions--rationale)
3. [Project Structure](#project-structure)
4. [Data Flow Patterns](#data-flow-patterns)
5. [Offline-First Strategy](#offline-first-strategy)
6. [API Layer Design](#api-layer-design)
7. [State Management Strategy](#state-management-strategy)
8. [PWA Configuration](#pwa-configuration)
9. [Error Handling & Retry Logic](#error-handling--retry-logic)
10. [Performance Considerations](#performance-considerations)

---

## Technology Stack

### Core Framework
- **React 18+** - UI library with concurrent features
- **TypeScript 5+** - Static typing and enhanced DX
- **Next.js 14+ (App Router)** - React framework with:
  - File-based routing
  - Server Components support
  - Built-in optimizations (Image, Font, Script)
  - Middleware for auth/routing logic

### State Management
- **TanStack Query v5** (React Query) - Server state management
  - Automatic caching and background refetching
  - Optimistic updates
  - Request deduplication
  - Offline mutations queue
- **Zustand 4+** - Client/UI state management
  - Lightweight (1KB)
  - Built-in devtools
  - Persist middleware for localStorage sync
  - No boilerplate

### Styling & UI
- **Tailwind CSS 3+** - Utility-first CSS framework
  - Mobile-first responsive design
  - Built-in dark mode support
  - Excellent tree-shaking
  - Fast development
- **shadcn/ui** - Accessible component library
  - Built on Radix UI primitives
  - Fully customizable with Tailwind
  - Copy-paste components (not npm package)
  - WAI-ARIA compliant

### Forms & Validation
- **React Hook Form 7+** - Form state management
  - Minimal re-renders
  - Built-in validation
  - Small bundle size
  - Excellent TypeScript support
- **Zod 3+** - Schema validation
  - TypeScript-first
  - Composable validators
  - Type inference
  - Integration with React Hook Form via `@hookform/resolvers`

### Offline & Data Persistence
- **Dexie.js 3+** - IndexedDB wrapper
  - TypeScript support out of the box
  - Observable queries (live queries)
  - Advanced querying (where, filter, orderBy)
  - Transaction support
  - Better for complex sync logic than LocalForage
- **Custom Sync Layer** - `lib/offline/sync.ts`
  - Queue-based synchronization
  - Retry logic with exponential backoff
  - Conflict resolution (last-write-wins for MVP)

### API Communication
- **Axios 1+** - HTTP client
  - Interceptors for auth/error handling
  - Request/response transformation
  - Built-in timeout support
  - Better offline detection than fetch
  - Automatic JSON parsing
  - Request cancellation

### PWA
- **@ducanh2912/next-pwa** - Next.js PWA plugin
  - Workbox integration
  - Auto-generated service worker
  - Precaching strategies
  - Runtime caching
  - Offline fallback
- **Web App Manifest** - PWA metadata

### Development Tools
- **ESLint 8+** - Code linting with Next.js config
- **Prettier 3+** - Code formatting
- **TypeScript 5+** - Static type checking
- **Husky** - Git hooks for pre-commit checks

---

## Architecture Decisions & Rationale

### Why Zustand over Redux/Context?

**Decision:** Use Zustand for UI/client state

**Rationale:**
- ✅ Minimal boilerplate (no actions, reducers, providers)
- ✅ Excellent TypeScript inference
- ✅ Persist middleware for offline state
- ✅ Can be used outside React components
- ✅ Perfect for online/offline status, UI modals, toasts
- ❌ Redux is overkill for this app size
- ❌ Context causes unnecessary re-renders

**Use Case:** Store current technician, online status, sync queue status, UI state (modals, toasts)

---

### Why TanStack Query over SWR?

**Decision:** Use TanStack Query for server state

**Rationale:**
- ✅ More powerful for offline-first (mutations queue)
- ✅ Built-in optimistic updates
- ✅ Better DevTools
- ✅ More granular cache control
- ✅ Supports dependent queries
- ✅ Better TypeScript support

**Use Case:** Manage jobs, reports, materials from API/IndexedDB

---

### Why Axios over Fetch API?

**Decision:** Use Axios for HTTP requests

**Rationale:**
- ✅ Interceptors (for auth tokens, error logging, retry logic)
- ✅ Automatic JSON transformation
- ✅ Built-in timeout (critical for offline detection)
- ✅ Request cancellation
- ✅ Better error handling structure
- ✅ Backwards compatible with older browsers (if needed)

**Example:**
```typescript
// lib/api/client.ts
const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || '/api',
  timeout: 10000, // 10s timeout for offline detection
});

// Request interceptor
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Response interceptor for offline detection
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (!error.response) {
      // Network error - likely offline
      store.getState().setOnlineStatus(false);
    }
    return Promise.reject(error);
  }
);
```

---

### Why Dexie.js over LocalForage?

**Decision:** Use Dexie.js for IndexedDB

**Rationale:**
- ✅ More powerful querying (where, filter, orderBy)
- ✅ Live queries (observables) for real-time UI updates
- ✅ Better TypeScript support
- ✅ Transaction support (critical for sync)
- ✅ Version management for schema migrations
- ✅ Better documentation and community
- ❌ LocalForage is too simple for complex sync logic

**Example:**
```typescript
// lib/offline/db.ts
import Dexie, { Table } from 'dexie';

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
  updatedAt: number; // for conflict resolution
}

export interface Report {
  id: string;
  jobId: string;
  masterId: string;
  createdAt: string;
  description: string;
  materialsUsed: { materialId: string; quantity: number }[];
  photos: string[];
  syncStatus: 'pending' | 'synced' | 'failed';
  retryCount: number;
  updatedAt: number;
}

export interface Material {
  id: string;
  name: string;
  unit: string;
}

class OnSiteWorkerDB extends Dexie {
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
```

---

### Why Tailwind CSS over CSS Modules?

**Decision:** Use Tailwind CSS for styling

**Rationale:**
- ✅ Mobile-first by default (perfect for PWA)
- ✅ Rapid prototyping
- ✅ Smaller CSS bundle (tree-shaking)
- ✅ No naming conflicts
- ✅ Excellent responsive utilities
- ✅ Built-in dark mode
- ✅ Works perfectly with shadcn/ui

---

### Why shadcn/ui over Material-UI/Chakra?

**Decision:** Use shadcn/ui for UI components

**Rationale:**
- ✅ Copy-paste, not npm dependency (better control)
- ✅ Built on Radix UI (accessibility)
- ✅ Tailwind-based (consistent styling)
- ✅ Fully customizable (you own the code)
- ✅ Smaller bundle size
- ❌ Material-UI is too heavy
- ❌ Chakra has its own styling system (conflicts with Tailwind)

---

### Why React Hook Form + Zod?

**Decision:** Use React Hook Form with Zod validation

**Rationale:**
- ✅ Minimal re-renders (uncontrolled inputs)
- ✅ TypeScript-first validation with Zod
- ✅ Type inference from schema
- ✅ Better performance than Formik
- ✅ Smaller bundle size

**Example:**
```typescript
// components/reports/ReportForm.tsx
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const reportSchema = z.object({
  description: z.string().min(10, 'Description must be at least 10 characters'),
  materialsUsed: z.array(z.object({
    materialId: z.string(),
    quantity: z.number().positive(),
  })),
  photos: z.array(z.string()).max(5, 'Maximum 5 photos'),
});

type ReportFormData = z.infer<typeof reportSchema>;

export function ReportForm() {
  const { register, handleSubmit, formState: { errors } } = useForm<ReportFormData>({
    resolver: zodResolver(reportSchema),
  });

  const onSubmit = async (data: ReportFormData) => {
    // Save to IndexedDB with syncStatus: 'pending'
  };

  return <form onSubmit={handleSubmit(onSubmit)}>...</form>;
}
```

---

## Project Structure

```
onsite-worker-pwa/
├── public/
│   ├── icons/
│   │   ├── icon-72x72.png
│   │   ├── icon-96x96.png
│   │   ├── icon-128x128.png
│   │   ├── icon-144x144.png
│   │   ├── icon-152x152.png
│   │   ├── icon-192x192.png
│   │   ├── icon-384x384.png
│   │   └── icon-512x512.png
│   ├── manifest.json             # PWA manifest
│   └── offline-fallback.html     # Offline fallback page
│
├── src/
│   ├── app/                      # Next.js App Router
│   │   ├── layout.tsx            # Root layout with providers
│   │   ├── page.tsx              # Landing/redirect page
│   │   ├── globals.css           # Tailwind imports + global styles
│   │   │
│   │   ├── (auth)/               # Auth route group
│   │   │   └── select-technician/
│   │   │       └── page.tsx      # Technician selection
│   │   │
│   │   ├── (app)/                # Main app route group (requires auth)
│   │   │   ├── layout.tsx        # App layout (header, nav)
│   │   │   ├── jobs/
│   │   │   │   ├── page.tsx      # Jobs list
│   │   │   │   └── [id]/
│   │   │   │       ├── page.tsx  # Job details
│   │   │   │       └── report/
│   │   │   │           └── page.tsx  # Report form
│   │   │   └── sync/
│   │   │       └── page.tsx      # Sync status screen
│   │   │
│   │   └── api/                  # API routes (for mock data)
│   │       ├── jobs/
│   │       │   ├── route.ts      # GET /api/jobs
│   │       │   └── [id]/
│   │       │       └── route.ts  # GET /api/jobs/:id
│   │       ├── reports/
│   │       │   └── route.ts      # POST /api/reports
│   │       └── materials/
│   │           └── route.ts      # GET /api/materials
│   │
│   ├── components/
│   │   ├── ui/                   # shadcn/ui components (copy-pasted)
│   │   │   ├── button.tsx
│   │   │   ├── card.tsx
│   │   │   ├── input.tsx
│   │   │   ├── select.tsx
│   │   │   ├── toast.tsx
│   │   │   └── ...
│   │   │
│   │   ├── jobs/
│   │   │   ├── JobCard.tsx       # Single job card
│   │   │   ├── JobList.tsx       # Jobs list with filters
│   │   │   ├── JobDetails.tsx    # Job detail view
│   │   │   └── JobStatusBadge.tsx
│   │   │
│   │   ├── reports/
│   │   │   ├── ReportForm.tsx    # Main report form
│   │   │   ├── MaterialsSelector.tsx
│   │   │   ├── PhotoUploader.tsx
│   │   │   └── ReportSummary.tsx
│   │   │
│   │   ├── sync/
│   │   │   ├── SyncStatusWidget.tsx   # Header sync indicator
│   │   │   ├── SyncQueue.tsx          # Pending items list
│   │   │   └── OnlineIndicator.tsx    # Online/offline badge
│   │   │
│   │   ├── layout/
│   │   │   ├── AppHeader.tsx
│   │   │   ├── AppNav.tsx
│   │   │   └── AppLayout.tsx
│   │   │
│   │   └── providers/
│   │       ├── QueryProvider.tsx      # TanStack Query setup
│   │       └── ToastProvider.tsx      # Toast notifications
│   │
│   ├── lib/
│   │   ├── offline/
│   │   │   ├── db.ts             # Dexie database schema
│   │   │   ├── jobs.ts           # Jobs cache operations
│   │   │   ├── reports.ts        # Reports CRUD + sync status
│   │   │   ├── materials.ts      # Materials cache
│   │   │   └── sync.ts           # Sync orchestrator
│   │   │
│   │   ├── api/
│   │   │   ├── client.ts         # Axios instance + interceptors
│   │   │   ├── jobs.ts           # Jobs API functions
│   │   │   ├── reports.ts        # Reports API functions
│   │   │   └── materials.ts      # Materials API functions
│   │   │
│   │   └── utils/
│   │       ├── date.ts           # Date formatting (date-fns)
│   │       ├── cn.ts             # Tailwind class merger (clsx + twMerge)
│   │       └── storage.ts        # LocalStorage helpers
│   │
│   ├── hooks/
│   │   ├── useOnlineStatus.ts    # Online/offline detection
│   │   ├── useJobs.ts            # TanStack Query hooks for jobs
│   │   ├── useReports.ts         # TanStack Query hooks for reports
│   │   ├── useMaterials.ts       # TanStack Query hooks for materials
│   │   └── useSync.ts            # Sync trigger + status
│   │
│   ├── store/
│   │   ├── authStore.ts          # Current technician state
│   │   ├── syncStore.ts          # Sync queue status
│   │   └── uiStore.ts            # UI state (modals, toasts)
│   │
│   ├── types/
│   │   ├── job.ts
│   │   ├── report.ts
│   │   ├── material.ts
│   │   ├── master.ts
│   │   └── api.ts                # API response types
│   │
│   └── middleware.ts             # Next.js middleware (auth check)
│
├── docs/
│   ├── PRD-onsite-worker.md
│   ├── ARCHITECTURE.md           # This file
│   └── ARCHITECTURE-RU.md
│
├── .eslintrc.json
├── .prettierrc
├── tailwind.config.ts
├── next.config.js                # PWA config included
├── tsconfig.json
└── package.json
```

---

## Data Flow Patterns

### Pattern 1: Initial Load (Cache-First)

```
User Opens App
    ↓
[Check if Technician Selected] ──→ No → Redirect to /select-technician
    ↓ Yes
[useOnlineStatus Hook Activates]
    ↓
┌─────────────────────────────────┐
│  TanStack Query: useJobs()      │
│  queryFn: async () => {         │
│    1. Load from IndexedDB       │ ← ALWAYS FIRST (instant UI)
│    2. If online, fetch from API │
│    3. Merge & update IndexedDB  │
│    4. Return merged data        │
│  }                              │
└─────────────────────────────────┘
    ↓
[Render Jobs List with Cached Data]
    ↓
[Background: Fetch Latest from API if Online]
    ↓
[Silent Update UI on New Data]
```

**Implementation:**
```typescript
// hooks/useJobs.ts
export function useJobs(masterId: string) {
  const { isOnline } = useOnlineStatus();

  return useQuery({
    queryKey: ['jobs', masterId],
    queryFn: async () => {
      // 1. Always read from cache first (instant)
      const cachedJobs = await db.jobs
        .where('masterId')
        .equals(masterId)
        .toArray();

      // 2. If online, fetch fresh data
      if (isOnline) {
        try {
          const { data } = await apiClient.get<Job[]>(`/jobs?masterId=${masterId}`);

          // 3. Update cache
          await db.jobs.bulkPut(data);

          return data;
        } catch (error) {
          // Network error - return cached data
          return cachedJobs;
        }
      }

      // Offline - return cached data
      return cachedJobs;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 30 * 60 * 1000, // 30 minutes (was cacheTime)
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
  });
}
```

---

### Pattern 2: Creating Report (Write-Through with Queue)

```
User Submits Report Form
    ↓
[Validate with Zod Schema]
    ↓ Valid
[Generate Unique ID (uuid)]
    ↓
┌─────────────────────────────────────────┐
│ Mutation: createReport                  │
│                                         │
│ mutationFn: async (data) => {           │
│   1. Save to IndexedDB                  │
│      syncStatus: 'pending'              │
│   2. Update Job status locally          │
│   3. If online, attempt API call        │
│   4. Update syncStatus based on result  │
│ }                                       │
└─────────────────────────────────────────┘
    ↓
    ├─→ ONLINE & API Success
    │   ├─→ Update syncStatus: 'synced'
    │   ├─→ Update Job on server
    │   └─→ Show success toast
    │
    ├─→ ONLINE & API Error
    │   ├─→ Keep syncStatus: 'pending'
    │   ├─→ Add to retry queue
    │   └─→ Show "Will retry" toast
    │
    └─→ OFFLINE
        ├─→ Keep syncStatus: 'pending'
        ├─→ Add to sync queue
        └─→ Show "Saved locally" toast
```

**Implementation:**
```typescript
// hooks/useReports.ts
export function useCreateReport() {
  const { isOnline } = useOnlineStatus();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (reportData: Omit<Report, 'id' | 'syncStatus' | 'retryCount' | 'updatedAt'>) => {
      const report: Report = {
        ...reportData,
        id: uuid(),
        syncStatus: 'pending',
        retryCount: 0,
        updatedAt: Date.now(),
      };

      // 1. Save to IndexedDB FIRST (guarantees data safety)
      await db.reports.add(report);

      // 2. Update job status locally
      await db.jobs.update(report.jobId, {
        status: 'completed',
        updatedAt: Date.now(),
      });

      // 3. If online, try to sync immediately
      if (isOnline) {
        try {
          const { data } = await apiClient.post('/reports', report);

          // Success - mark as synced
          await db.reports.update(report.id, {
            syncStatus: 'synced',
            updatedAt: Date.now(),
          });

          return { ...report, syncStatus: 'synced' as const };
        } catch (error) {
          // API error - will retry later
          console.error('Failed to sync report:', error);
          return report; // Still pending
        }
      }

      // Offline - will sync later
      return report;
    },
    onSuccess: () => {
      // Invalidate jobs query to refresh UI
      queryClient.invalidateQueries({ queryKey: ['jobs'] });
    },
  });
}
```

---

### Pattern 3: Background Sync on Reconnect

```
[Network Status Changes]
    ↓
[useOnlineStatus detects online]
    ↓
[Trigger Sync Process via useSync]
    ↓
┌──────────────────────────────────┐
│ lib/offline/sync.ts              │
│                                  │
│ syncPendingReports() {           │
│   1. Query all 'pending' reports │
│   2. For each report:            │
│      - Send to API               │
│      - On success: 'synced'      │
│      - On error: 'failed'        │
│      - Increment retryCount      │
│   3. Update sync status UI       │
│ }                                │
└──────────────────────────────────┘
    ↓
[Update syncStore with results]
    ↓
[Show notification if all synced]
```

**Implementation:**
```typescript
// lib/offline/sync.ts
import { db } from './db';
import { apiClient } from '../api/client';
import { useSyncStore } from '@/store/syncStore';

export async function syncPendingReports(): Promise<SyncResult> {
  const pendingReports = await db.reports
    .where('syncStatus')
    .equals('pending')
    .or('syncStatus')
    .equals('failed')
    .toArray();

  if (pendingReports.length === 0) {
    return { success: 0, failed: 0 };
  }

  let successCount = 0;
  let failedCount = 0;

  for (const report of pendingReports) {
    try {
      // Attempt to send to API
      await apiClient.post('/reports', report);

      // Success - mark as synced
      await db.reports.update(report.id, {
        syncStatus: 'synced',
        retryCount: 0,
        updatedAt: Date.now(),
      });

      successCount++;
    } catch (error) {
      // Failed - increment retry count
      await db.reports.update(report.id, {
        syncStatus: 'failed',
        retryCount: report.retryCount + 1,
        updatedAt: Date.now(),
      });

      failedCount++;
    }
  }

  // Update global sync status
  useSyncStore.getState().updateSyncStatus({
    pendingCount: failedCount,
    lastSyncAt: new Date().toISOString(),
  });

  return { success: successCount, failed: failedCount };
}

// Hook for components
export function useSync() {
  const { isOnline } = useOnlineStatus();

  return useMutation({
    mutationFn: syncPendingReports,
    onSuccess: (result) => {
      if (result.success > 0) {
        toast.success(`${result.success} reports synced`);
      }
      if (result.failed > 0) {
        toast.warning(`${result.failed} reports failed to sync`);
      }
    },
  });
}
```

---

### Pattern 4: Optimistic Updates

For better UX, update UI immediately without waiting for server:

```typescript
// hooks/useJobs.ts
export function useUpdateJobStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ jobId, status }: { jobId: string; status: JobStatus }) => {
      // Update IndexedDB
      await db.jobs.update(jobId, { status, updatedAt: Date.now() });

      // Try to sync if online
      if (navigator.onLine) {
        await apiClient.patch(`/jobs/${jobId}`, { status });
      }

      return { jobId, status };
    },

    // Optimistic update
    onMutate: async ({ jobId, status }) => {
      // Cancel outgoing queries
      await queryClient.cancelQueries({ queryKey: ['jobs'] });

      // Snapshot current state
      const previousJobs = queryClient.getQueryData<Job[]>(['jobs']);

      // Optimistically update cache
      queryClient.setQueryData<Job[]>(['jobs'], (old) =>
        old?.map((job) => job.id === jobId ? { ...job, status } : job)
      );

      return { previousJobs };
    },

    // Rollback on error
    onError: (err, variables, context) => {
      if (context?.previousJobs) {
        queryClient.setQueryData(['jobs'], context.previousJobs);
      }
      toast.error('Failed to update job status');
    },
  });
}
```

---

## Offline-First Strategy

### Service Worker Caching Strategy

```javascript
// next.config.js
const withPWA = require('@ducanh2912/next-pwa').default({
  dest: 'public',
  disable: process.env.NODE_ENV === 'development',
  register: true,
  skipWaiting: true,
  runtimeCaching: [
    {
      urlPattern: /^https:\/\/fonts\.(?:googleapis|gstatic)\.com\/.*/i,
      handler: 'CacheFirst',
      options: {
        cacheName: 'google-fonts',
        expiration: {
          maxEntries: 4,
          maxAgeSeconds: 365 * 24 * 60 * 60, // 1 year
        },
      },
    },
    {
      urlPattern: /^https:\/\/.*\.(?:png|jpg|jpeg|svg|gif|webp)$/i,
      handler: 'CacheFirst',
      options: {
        cacheName: 'images',
        expiration: {
          maxEntries: 64,
          maxAgeSeconds: 30 * 24 * 60 * 60, // 30 days
        },
      },
    },
    {
      urlPattern: /^\/api\/jobs.*/i,
      handler: 'NetworkFirst',
      options: {
        cacheName: 'api-jobs',
        networkTimeoutSeconds: 10,
        expiration: {
          maxEntries: 50,
          maxAgeSeconds: 5 * 60, // 5 minutes
        },
      },
    },
    {
      urlPattern: /^\/api\/materials.*/i,
      handler: 'CacheFirst',
      options: {
        cacheName: 'api-materials',
        expiration: {
          maxEntries: 1,
          maxAgeSeconds: 24 * 60 * 60, // 24 hours
        },
      },
    },
  ],
});

module.exports = withPWA({
  // Your Next.js config
});
```

### Offline Detection

```typescript
// hooks/useOnlineStatus.ts
import { useEffect } from 'react';
import { create } from 'zustand';

interface OnlineStore {
  isOnline: boolean;
  setOnline: (status: boolean) => void;
}

const useOnlineStore = create<OnlineStore>((set) => ({
  isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
  setOnline: (status) => set({ isOnline: status }),
}));

export function useOnlineStatus() {
  const { isOnline, setOnline } = useOnlineStore();

  useEffect(() => {
    const handleOnline = () => {
      setOnline(true);
      // Trigger sync
      syncPendingReports();
    };

    const handleOffline = () => {
      setOnline(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [setOnline]);

  return { isOnline };
}
```

---

## API Layer Design

### API Client Setup

```typescript
// lib/api/client.ts
import axios, { AxiosError } from 'axios';
import { useAuthStore } from '@/store/authStore';

export const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || '/api',
  timeout: 10000, // 10 seconds
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
apiClient.interceptors.request.use(
  (config) => {
    const { currentMaster } = useAuthStore.getState();
    if (currentMaster) {
      config.headers['X-Master-Id'] = currentMaster.id;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    // Network error - likely offline
    if (!error.response) {
      console.log('Network error - app is offline');
      // Update online status
      useOnlineStore.getState().setOnline(false);
    }

    // 401 - unauthorized
    if (error.response?.status === 401) {
      useAuthStore.getState().clearMaster();
      window.location.href = '/select-technician';
    }

    return Promise.reject(error);
  }
);
```

### API Functions

```typescript
// lib/api/jobs.ts
import { apiClient } from './client';
import { Job } from '@/types/job';

export const jobsApi = {
  getAll: (masterId: string) =>
    apiClient.get<Job[]>('/jobs', { params: { masterId } }),

  getById: (id: string) =>
    apiClient.get<Job>(`/jobs/${id}`),

  updateStatus: (id: string, status: Job['status']) =>
    apiClient.patch<Job>(`/jobs/${id}`, { status }),
};

// lib/api/reports.ts
import { Report } from '@/types/report';

export const reportsApi = {
  create: (report: Omit<Report, 'id' | 'syncStatus' | 'retryCount'>) =>
    apiClient.post<Report>('/reports', report),

  getByJobId: (jobId: string) =>
    apiClient.get<Report[]>('/reports', { params: { jobId } }),
};

// lib/api/materials.ts
import { Material } from '@/types/material';

export const materialsApi = {
  getAll: () => apiClient.get<Material[]>('/materials'),
};
```

---

## State Management Strategy

### Zustand Stores

```typescript
// store/authStore.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Master } from '@/types/master';

interface AuthState {
  currentMaster: Master | null;
  setMaster: (master: Master) => void;
  clearMaster: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      currentMaster: null,
      setMaster: (master) => set({ currentMaster: master }),
      clearMaster: () => set({ currentMaster: null }),
    }),
    {
      name: 'onsite-auth',
    }
  )
);

// store/syncStore.ts
interface SyncState {
  pendingCount: number;
  lastSyncAt: string | null;
  isSyncing: boolean;
  updateSyncStatus: (status: Partial<Omit<SyncState, 'updateSyncStatus' | 'setSyncing'>>) => void;
  setSyncing: (isSyncing: boolean) => void;
}

export const useSyncStore = create<SyncState>((set) => ({
  pendingCount: 0,
  lastSyncAt: null,
  isSyncing: false,
  updateSyncStatus: (status) => set(status),
  setSyncing: (isSyncing) => set({ isSyncing }),
}));

// store/uiStore.ts
interface UIState {
  isInstallPromptVisible: boolean;
  showInstallPrompt: () => void;
  hideInstallPrompt: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  isInstallPromptVisible: false,
  showInstallPrompt: () => set({ isInstallPromptVisible: true }),
  hideInstallPrompt: () => set({ isInstallPromptVisible: false }),
}));
```

---

## PWA Configuration

### Manifest

```json
// public/manifest.json
{
  "name": "On-Site Worker",
  "short_name": "OnSite",
  "description": "Offline-first app for field technicians",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#ffffff",
  "theme_color": "#3b82f6",
  "orientation": "portrait",
  "icons": [
    {
      "src": "/icons/icon-72x72.png",
      "sizes": "72x72",
      "type": "image/png",
      "purpose": "any maskable"
    },
    {
      "src": "/icons/icon-96x96.png",
      "sizes": "96x96",
      "type": "image/png",
      "purpose": "any maskable"
    },
    {
      "src": "/icons/icon-128x128.png",
      "sizes": "128x128",
      "type": "image/png",
      "purpose": "any maskable"
    },
    {
      "src": "/icons/icon-144x144.png",
      "sizes": "144x144",
      "type": "image/png",
      "purpose": "any maskable"
    },
    {
      "src": "/icons/icon-152x152.png",
      "sizes": "152x152",
      "type": "image/png",
      "purpose": "any maskable"
    },
    {
      "src": "/icons/icon-192x192.png",
      "sizes": "192x192",
      "type": "image/png",
      "purpose": "any maskable"
    },
    {
      "src": "/icons/icon-384x384.png",
      "sizes": "384x384",
      "type": "image/png",
      "purpose": "any maskable"
    },
    {
      "src": "/icons/icon-512x512.png",
      "sizes": "512x512",
      "type": "image/png",
      "purpose": "any maskable"
    }
  ]
}
```

---

## Error Handling & Retry Logic

### Exponential Backoff for Sync

```typescript
// lib/offline/sync.ts
const MAX_RETRIES = 5;
const BASE_DELAY = 1000; // 1 second

export async function syncWithRetry(report: Report): Promise<boolean> {
  const retryCount = report.retryCount || 0;

  if (retryCount >= MAX_RETRIES) {
    console.error(`Max retries reached for report ${report.id}`);
    return false;
  }

  try {
    await apiClient.post('/reports', report);
    return true;
  } catch (error) {
    const delay = BASE_DELAY * Math.pow(2, retryCount); // Exponential backoff
    console.log(`Retry ${retryCount + 1} after ${delay}ms`);

    await new Promise((resolve) => setTimeout(resolve, delay));

    // Update retry count
    await db.reports.update(report.id, {
      retryCount: retryCount + 1,
    });

    return syncWithRetry({ ...report, retryCount: retryCount + 1 });
  }
}
```

---

## Performance Considerations

### 1. Code Splitting
- Use Next.js dynamic imports for heavy components
- Lazy load report form components

```typescript
const ReportForm = dynamic(() => import('@/components/reports/ReportForm'), {
  loading: () => <Skeleton className="h-96" />,
});
```

### 2. Image Optimization
- Use Next.js Image component
- Compress photos before saving to IndexedDB
- Use WebP format

```typescript
// lib/utils/image.ts
export async function compressImage(file: File): Promise<string> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d')!;

        // Max dimensions
        const MAX_WIDTH = 1024;
        const MAX_HEIGHT = 1024;

        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_WIDTH) {
            height *= MAX_WIDTH / width;
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width *= MAX_HEIGHT / height;
            height = MAX_HEIGHT;
          }
        }

        canvas.width = width;
        canvas.height = height;
        ctx.drawImage(img, 0, 0, width, height);

        resolve(canvas.toDataURL('image/webp', 0.8));
      };
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  });
}
```

### 3. IndexedDB Performance
- Use bulk operations (bulkPut, bulkAdd)
- Index frequently queried fields
- Limit query results

### 4. Bundle Size
- Analyze with `@next/bundle-analyzer`
- Tree-shake unused code
- Use lighter alternatives (date-fns instead of moment)

---

## Summary

This architecture provides:

✅ **Definitive technology choices** - No "or" options, every decision is made
✅ **Offline-first** - IndexedDB + Service Worker + sync queue
✅ **Type-safe** - TypeScript everywhere with Zod validation
✅ **Performant** - Optimistic updates, code splitting, image compression
✅ **Maintainable** - Clear structure, separation of concerns
✅ **Scalable** - Ready for v2 features (auth, geolocation, etc.)

**Next steps:**
1. Set up the project with these exact technologies
2. Implement the core offline layer (Dexie schema + sync)
3. Build the jobs list with TanStack Query
4. Create the report form with React Hook Form + Zod
5. Configure PWA with next-pwa
6. Test offline scenarios thoroughly
