# Custom Hooks Documentation

This directory contains all custom React hooks for the On-Site Worker PWA.

## Overview

All hooks follow these principles:
1. **Cache-First Strategy** - Always load from IndexedDB first for instant UI
2. **Background Sync** - Fetch fresh data from API when online
3. **Optimistic Updates** - Update UI immediately, rollback on error
4. **Type Safety** - Full TypeScript support
5. **TanStack Query Integration** - Leverages React Query for server state

## Available Hooks

### 📡 Network Status

#### useOnlineStatus()
Monitors network connectivity and updates UI store.

```typescript
import { useOnlineStatus } from '@/hooks';

function Component() {
  const isOnline = useOnlineStatus();

  return <div>{isOnline ? 'Online' : 'Offline'}</div>;
}
```

**Features:**
- Listens to `online`/`offline` events
- Updates UI store automatically
- Dispatches custom events for sync
- Returns current online status

#### useNetworkStatus()
Enhanced network status with connection details.

```typescript
const { isOnline, effectiveType, downlink, rtt } = useNetworkStatus();
```

**Returns:**
- `isOnline`: boolean
- `effectiveType`: '4g' | '3g' | '2g' | 'slow-2g'
- `downlink`: number (Mbps)
- `rtt`: number (ms)
- `saveData`: boolean

---

### 💼 Jobs

#### useJobs(masterId)
Get all jobs for a master with cache-first strategy.

```typescript
import { useJobs } from '@/hooks';

function JobsList() {
  const masterId = useAuthStore((state) => state.currentMaster?.id);
  const { data: jobs, isLoading } = useJobs(masterId);

  if (isLoading) return <div>Loading...</div>;

  return (
    <div>
      {jobs?.map(job => <JobCard key={job.id} job={job} />)}
    </div>
  );
}
```

**Strategy:**
1. Load from IndexedDB (instant)
2. Fetch from API if online (background)
3. Update cache with fresh data
4. Return latest data

#### useJob(jobId)
Get a single job by ID.

```typescript
const { data: job } = useJob('job-1');
```

#### useUpdateJobStatus()
Update job status with optimistic updates.

```typescript
const updateStatus = useUpdateJobStatus();

updateStatus.mutate({
  jobId: 'job-1',
  status: 'completed',
});
```

**Features:**
- Optimistic UI update
- Automatic rollback on error
- Updates both IndexedDB and API
- Shows toast notifications

#### useJobsByStatus(masterId, status)
Filter jobs by status.

```typescript
const { data: activeJobs } = useJobsByStatus(masterId, 'in_progress');
```

#### useTodayJobs(masterId)
Get jobs scheduled for today.

```typescript
const { data: todayJobs } = useTodayJobs(masterId);
```

---

### 📝 Reports

#### useReports(masterId)
Get all reports for a master.

```typescript
const { data: reports } = useReports(masterId);
```

#### useReportsByJob(jobId)
Get reports for a specific job.

```typescript
const { data: jobReports } = useReportsByJob('job-1');
```

#### useCreateReport()
Create a new report with optimistic updates.

```typescript
import { useCreateReport } from '@/hooks';

function ReportForm() {
  const createReport = useCreateReport();

  const handleSubmit = (data) => {
    createReport.mutate({
      jobId: 'job-1',
      masterId: 'master-1',
      description: 'Work completed',
      materialsUsed: [{ materialId: 'mat-1', quantity: 5 }],
      photos: [],
    });
  };

  return <form onSubmit={handleSubmit}>...</form>;
}
```

**Features:**
- Saves to IndexedDB immediately
- Syncs to API if online
- Queues for later sync if offline
- Updates job status automatically
- Optimistic UI updates
- Toast notifications

**Flow:**
1. Save to IndexedDB (guarantee data safety)
2. Update job status locally
3. If online: sync to API
4. If offline: add to sync queue
5. Update UI optimistically

#### usePendingReports()
Get all reports waiting to be synced.

```typescript
const { data: pending } = usePendingReports();
```

#### useReportStats(masterId)
Get report statistics.

```typescript
const { data: stats } = useReportStats(masterId);
// { total: 10, synced: 8, pending: 2, failed: 0 }
```

---

### 🔧 Materials

#### useMaterials()
Get all materials.

```typescript
const { data: materials } = useMaterials();
```

**Cache Strategy:**
- 24 hour stale time (materials rarely change)
- 7 day cache time
- No refetch on window focus
- Refetch on reconnect

#### useMaterial(materialId)
Get a single material.

```typescript
const { data: material } = useMaterial('mat-1');
```

#### useMaterialsByIds(ids)
Get multiple materials by IDs.

```typescript
const { data: selectedMaterials } = useMaterialsByIds(['mat-1', 'mat-2']);
```

#### useMaterialsLookup()
Get a lookup map for quick access.

```typescript
const { lookup, getMaterial, getMaterialName } = useMaterialsLookup();

const name = getMaterialName('mat-1'); // "Кабель ВВГ 3x2.5"
const unit = lookup.get('mat-1')?.unit; // "м"
```

#### useMaterialSearch(query)
Search materials by name.

```typescript
const { data: results } = useMaterialSearch('кабель');
```

#### useMaterialsGrouped()
Get materials grouped alphabetically.

```typescript
const { data: grouped } = useMaterialsGrouped();
// [{ letter: 'А', materials: [...] }, { letter: 'К', materials: [...] }]
```

---

### 🔄 Sync

#### useSync()
Manual sync trigger.

```typescript
import { useSync } from '@/hooks';

function SyncButton() {
  const { sync, isSyncing } = useSync();

  return (
    <button onClick={sync} disabled={isSyncing}>
      {isSyncing ? 'Syncing...' : 'Sync Now'}
    </button>
  );
}
```

**Returns:**
- `sync()`: Trigger sync manually
- `isSyncing`: boolean
- `lastResult`: { success, failed, total }
- `error`: Error | null

#### useAutoSync()
Automatically syncs when coming online.

```typescript
// In app root (layout.tsx)
function AppLayout({ children }) {
  useAutoSync(); // Set up auto-sync

  return <div>{children}</div>;
}
```

**Features:**
- Syncs on initial mount if online
- Syncs when coming back online
- 1 second delay for connection stability

#### useSyncInterval(intervalMs)
Periodic background sync.

```typescript
// Sync every 5 minutes
useSyncInterval(5 * 60 * 1000);
```

#### useSyncStatus()
Get current sync status.

```typescript
const {
  isSyncing,
  pendingCount,
  failedCount,
  lastSyncAt,
  hasPending,
} = useSyncStatus();
```

#### useRetryFailedReports()
Retry only failed reports.

```typescript
const retryFailed = useRetryFailedReports();

retryFailed.mutate(); // Retry all failed reports
```

---

## Usage Patterns

### Pattern 1: Component with Data
```typescript
import { useJobs } from '@/hooks';
import { useAuthStore } from '@/store';

function JobsList() {
  const masterId = useAuthStore((state) => state.currentMaster?.id);
  const { data: jobs, isLoading, error } = useJobs(masterId);

  if (isLoading) return <Skeleton />;
  if (error) return <Error message={error.message} />;
  if (!jobs?.length) return <Empty />;

  return (
    <div>
      {jobs.map(job => <JobCard key={job.id} job={job} />)}
    </div>
  );
}
```

### Pattern 2: Mutation with Feedback
```typescript
import { useCreateReport } from '@/hooks';

function ReportForm() {
  const createReport = useCreateReport();

  const handleSubmit = async (data) => {
    try {
      await createReport.mutateAsync(data);
      // Success - navigate away
      router.push('/jobs');
    } catch (error) {
      // Error already shown via toast
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <button disabled={createReport.isPending}>
        {createReport.isPending ? 'Saving...' : 'Save Report'}
      </button>
    </form>
  );
}
```

### Pattern 3: Combined Hooks
```typescript
import { useJobs, useSyncStatus, useOnlineStatus } from '@/hooks';

function Dashboard() {
  const isOnline = useOnlineStatus();
  const { data: jobs } = useJobs(masterId);
  const { pendingCount, isSyncing } = useSyncStatus();

  return (
    <div>
      <StatusBar
        online={isOnline}
        pending={pendingCount}
        syncing={isSyncing}
      />
      <JobsList jobs={jobs} />
    </div>
  );
}
```

### Pattern 4: Auto-Sync Setup
```typescript
// app/layout.tsx
import { useAutoSync, useSyncInterval } from '@/hooks';

export default function RootLayout({ children }) {
  useAutoSync(); // Sync on mount and when coming online
  useSyncInterval(5 * 60 * 1000); // Sync every 5 minutes

  return (
    <html>
      <body>{children}</body>
    </html>
  );
}
```

## Best Practices

1. **Always enable conditionally**
   ```typescript
   useJobs(masterId, { enabled: !!masterId })
   ```

2. **Use selectors with stores**
   ```typescript
   const masterId = useAuthStore((state) => state.currentMaster?.id);
   ```

3. **Handle loading states**
   ```typescript
   if (isLoading) return <Skeleton />;
   ```

4. **Handle errors gracefully**
   ```typescript
   if (error) return <ErrorBoundary error={error} />;
   ```

5. **Invalidate related queries**
   ```typescript
   onSuccess: () => {
     queryClient.invalidateQueries({ queryKey: ['jobs'] });
   }
   ```

## Testing

Hooks can be tested using `@testing-library/react-hooks`:

```typescript
import { renderHook, waitFor } from '@testing-library/react';
import { useJobs } from '@/hooks';

test('useJobs loads from cache first', async () => {
  const { result } = renderHook(() => useJobs('master-1'));

  await waitFor(() => {
    expect(result.current.data).toBeDefined();
  });
});
```

## Performance Tips

1. **Use specific hooks** - `useJob` instead of `useJobs` when possible
2. **Leverage stale times** - Reduce unnecessary refetches
3. **Enable conditionally** - Don't fetch if data not needed
4. **Use selectors** - Minimize re-renders with Zustand selectors
