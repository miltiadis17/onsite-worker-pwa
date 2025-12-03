# Custom Hooks Implementation

## Overview

Successfully implemented comprehensive custom hooks layer with cache-first strategy, optimistic updates, and full offline support.

## ✅ What Was Implemented

### 1. useOnlineStatus Hook (`hooks/useOnlineStatus.ts`)

**Purpose:** Monitor network connectivity and manage online/offline state.

**Features:**
- ✅ Listens to `online`/`offline` browser events
- ✅ Updates UI store automatically
- ✅ Dispatches custom events (`app-online`, `app-offline`)
- ✅ Enhanced version with Network Information API
- ✅ Returns connection details (speed, type, RTT)

**API:**
```typescript
const isOnline = useOnlineStatus();

const { isOnline, effectiveType, downlink, rtt } = useNetworkStatus();
```

**Integration:**
- Updates `useUIStore` online status
- Triggers auto-sync when coming online
- Used by all data hooks to determine sync strategy

---

### 2. useJobs Hook (`hooks/useJobs.ts`)

**Purpose:** Manage jobs with cache-first strategy.

**Hooks Provided:**
- `useJobs(masterId)` - Get all jobs for a master
- `useJob(jobId)` - Get single job by ID
- `useUpdateJobStatus()` - Update job status with optimistic updates
- `useJobsByStatus(masterId, status)` - Filter jobs by status
- `useTodayJobs(masterId)` - Get today's jobs

**Cache-First Strategy:**
```
1. Load from IndexedDB (instant UI)
2. If online → Fetch from API (background)
3. Update IndexedDB with fresh data
4. Return latest data
```

**Features:**
- ✅ Instant UI with cached data
- ✅ Background refresh when online
- ✅ Optimistic updates for status changes
- ✅ Automatic rollback on errors
- ✅ Toast notifications
- ✅ 5-minute stale time, 30-minute cache

**Example:**
```typescript
const { data: jobs, isLoading } = useJobs(masterId);

const updateStatus = useUpdateJobStatus();
updateStatus.mutate({ jobId: 'job-1', status: 'completed' });
```

---

### 3. useReports Hook (`hooks/useReports.ts`)

**Purpose:** Manage reports with optimistic updates and offline queue.

**Hooks Provided:**
- `useReports(masterId)` - Get all reports for a master
- `useReportsByJob(jobId)` - Get reports for a job
- `useCreateReport()` - Create report with optimistic updates
- `usePendingReports()` - Get reports waiting to sync
- `useReportStats(masterId)` - Get report statistics

**Create Report Flow:**
```
1. Save to IndexedDB (guarantee data safety)
2. Update job status locally
3. Optimistically update UI
4. If online → Sync to API
5. If offline → Add to sync queue
6. Show appropriate toast notification
```

**Features:**
- ✅ Optimistic UI updates
- ✅ Automatic rollback on error
- ✅ Offline queue management
- ✅ Automatic job status updates
- ✅ Sync tracking with retry counts
- ✅ Toast notifications for feedback

**Example:**
```typescript
const createReport = useCreateReport();

createReport.mutate({
  jobId: 'job-1',
  masterId: 'master-1',
  description: 'Work completed',
  materialsUsed: [{ materialId: 'mat-1', quantity: 5 }],
  photos: [],
});
```

---

### 4. useMaterials Hook (`hooks/useMaterials.ts`)

**Purpose:** Manage materials catalog with long-term caching.

**Hooks Provided:**
- `useMaterials()` - Get all materials
- `useMaterial(id)` - Get single material
- `useMaterialsByIds(ids)` - Get multiple materials
- `useMaterialsLookup()` - Get lookup map for quick access
- `useMaterialSearch(query)` - Search materials by name
- `useMaterialsGrouped()` - Get materials grouped alphabetically

**Cache Strategy:**
- 24-hour stale time (materials rarely change)
- 7-day cache time
- No refetch on window focus
- Refetch on reconnect only

**Features:**
- ✅ Long-term caching
- ✅ Quick lookup utilities
- ✅ Search functionality
- ✅ Alphabetical grouping
- ✅ Optimized for stable data

**Example:**
```typescript
const { data: materials } = useMaterials();

const { getMaterialName } = useMaterialsLookup();
const name = getMaterialName('mat-1'); // "Кабель ВВГ 3x2.5"

const { data: results } = useMaterialSearch('кабель');
```

---

### 5. useSync Hook (`hooks/useSync.ts`)

**Purpose:** Manage synchronization of offline data.

**Hooks Provided:**
- `useSync()` - Manual sync trigger
- `useAutoSync()` - Automatic sync on reconnect
- `useSyncInterval(ms)` - Periodic background sync
- `useSyncStatus()` - Get current sync status
- `useRetryFailedReports()` - Retry failed reports

**Sync Flow:**
```
1. Get all pending/failed reports from IndexedDB
2. For each report:
   - Try to send to API
   - On success → Mark as 'synced'
   - On failure → Mark as 'failed', increment retry count
3. Update sync store with results
4. Show toast notification
5. Invalidate queries to refresh UI
```

**Features:**
- ✅ Manual and automatic sync
- ✅ Periodic background sync
- ✅ Retry logic with exponential backoff
- ✅ Sync status tracking
- ✅ Failed reports retry
- ✅ Queue management
- ✅ Toast notifications

**Example:**
```typescript
// Manual sync
const { sync, isSyncing } = useSync();
<button onClick={sync} disabled={isSyncing}>Sync</button>

// Auto sync (in app root)
useAutoSync();

// Periodic sync every 5 minutes
useSyncInterval(5 * 60 * 1000);

// Status
const { pendingCount, isSyncing } = useSyncStatus();
```

---

## 📁 File Structure

```
src/hooks/
├── useOnlineStatus.ts    # Network connectivity monitoring
├── useJobs.ts            # Jobs management (cache-first)
├── useReports.ts         # Reports with optimistic updates
├── useMaterials.ts       # Materials catalog
├── useSync.ts            # Synchronization management
├── index.ts              # Barrel export
└── README.md             # Documentation
```

## 🎯 Key Features

### Cache-First Strategy
All data hooks load from IndexedDB first for instant UI, then fetch from API in background.

```typescript
// Pattern used in all hooks
const cachedData = await db.table.toArray(); // Instant
if (isOnline) {
  const freshData = await api.getAll(); // Background
  await db.table.bulkPut(freshData); // Update cache
  return freshData;
}
return cachedData;
```

### Optimistic Updates
Mutations update UI immediately, rollback on error.

```typescript
onMutate: async (newData) => {
  // Cancel outgoing queries
  await queryClient.cancelQueries();

  // Snapshot previous state
  const previous = queryClient.getQueryData();

  // Optimistically update
  queryClient.setQueryData(newData);

  return { previous };
},
onError: (err, vars, context) => {
  // Rollback on error
  queryClient.setQueryData(context.previous);
}
```

### Offline Queue
Reports created offline are queued for sync.

```typescript
// Save to IndexedDB
await db.reports.add({ ...report, syncStatus: 'pending' });

// Add to sync queue
addToQueue({ id, type: 'report', timestamp, retryCount: 0 });

// Sync when online
useAutoSync(); // Automatically syncs on reconnect
```

### Type Safety
All hooks are fully typed with TypeScript.

```typescript
const { data: jobs } = useJobs(masterId); // Job[]
const { data: report } = useCreateReport(); // Report
```

## 📊 Hook Dependencies

```
useOnlineStatus
    ↓
    ├─→ useJobs (checks online status)
    ├─→ useReports (checks online status)
    ├─→ useMaterials (checks online status)
    └─→ useSync (requires online)

useJobs
    ↓
    └─→ useReports (updates job status on report create)

useReports
    ↓
    └─→ useSync (adds to queue when offline)

useSync
    ↓
    ├─→ Updates IndexedDB
    ├─→ Updates Sync Store
    └─→ Invalidates TanStack Query cache
```

## 🔄 Data Flow Example

### Creating a Report (Complete Flow)

```
User submits report form
    ↓
useCreateReport().mutate()
    ↓
1. Optimistic Update
   ├─ Update UI immediately
   └─ Show optimistic state
    ↓
2. Save to IndexedDB
   ├─ report.syncStatus = 'pending'
   └─ job.status = 'completed'
    ↓
3. Check Online Status
   ├─ If ONLINE:
   │  ├─ Send to API
   │  ├─ On success: syncStatus = 'synced'
   │  └─ On error: add to queue
   │
   └─ If OFFLINE:
      └─ Add to sync queue
    ↓
4. Update Sync Store
   ├─ pendingCount++
   └─ Update queue items
    ↓
5. Show Toast
   ├─ Success: "Report created and synced!"
   └─ Offline: "Saved locally, will sync when online"
    ↓
6. Invalidate Queries
   ├─ jobs query
   └─ reports query
```

## 💡 Usage Examples

### Example 1: Jobs List Component
```typescript
import { useJobs, useTodayJobs } from '@/hooks';
import { useAuthStore } from '@/store';

function JobsList() {
  const masterId = useAuthStore((state) => state.currentMaster?.id);
  const { data: todayJobs, isLoading } = useTodayJobs(masterId);

  if (isLoading) return <Skeleton />;

  return (
    <div>
      {todayJobs?.map(job => (
        <JobCard key={job.id} job={job} />
      ))}
    </div>
  );
}
```

### Example 2: Report Form
```typescript
import { useCreateReport } from '@/hooks';
import { useRouter } from 'next/navigation';

function ReportForm({ jobId, masterId }) {
  const createReport = useCreateReport();
  const router = useRouter();

  const handleSubmit = async (data) => {
    await createReport.mutateAsync({
      jobId,
      masterId,
      ...data,
    });

    router.push('/jobs');
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* form fields */}
      <button disabled={createReport.isPending}>
        {createReport.isPending ? 'Saving...' : 'Save Report'}
      </button>
    </form>
  );
}
```

### Example 3: Sync Status Widget
```typescript
import { useSyncStatus, useSync } from '@/hooks';

function SyncWidget() {
  const { isSyncing, pendingCount } = useSyncStatus();
  const { sync } = useSync();

  if (pendingCount === 0) return null;

  return (
    <div>
      <span>{pendingCount} pending</span>
      <button onClick={sync} disabled={isSyncing}>
        {isSyncing ? '⏳' : '🔄'}
      </button>
    </div>
  );
}
```

### Example 4: Material Selector
```typescript
import { useMaterialsGrouped } from '@/hooks';

function MaterialSelector() {
  const { data: grouped } = useMaterialsGrouped();

  return (
    <div>
      {grouped?.map(({ letter, materials }) => (
        <div key={letter}>
          <h3>{letter}</h3>
          {materials.map(material => (
            <div key={material.id}>{material.name}</div>
          ))}
        </div>
      ))}
    </div>
  );
}
```

### Example 5: Auto-Sync Setup
```typescript
// app/layout.tsx
import { useAutoSync, useSyncInterval } from '@/hooks';

export default function RootLayout({ children }) {
  useAutoSync(); // Sync on mount and reconnect
  useSyncInterval(5 * 60 * 1000); // Every 5 minutes

  return <html><body>{children}</body></html>;
}
```

## 🧪 Testing

All hooks can be tested using React Testing Library:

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

## 📈 Performance Optimizations

1. **Stale Times**
   - Jobs: 5 minutes
   - Materials: 24 hours
   - Reports: 5 minutes

2. **Cache Times**
   - Jobs: 30 minutes
   - Materials: 7 days
   - Reports: 30 minutes

3. **Conditional Fetching**
   ```typescript
   enabled: !!masterId // Only fetch if condition met
   ```

4. **Background Refetch**
   - On window focus (jobs, reports)
   - On reconnect (all)
   - Periodic (configurable)

## 🚀 Next Steps

Hooks are ready for integration with:
1. React components (pages, layouts)
2. Forms (report creation, job management)
3. Widgets (sync status, online indicator)
4. Root layout (auto-sync setup)

## ✅ Status

**Implementation Status:** ✅ Complete
**TypeScript Check:** ✅ Passing
**Hooks Count:** 25 hooks across 5 files
**Documentation:** ✅ Complete
**Ready for Use:** ✅ Yes

## 📚 Documentation Files

- `src/hooks/README.md` - Detailed hook documentation
- `HOOKS_IMPLEMENTATION.md` - This file (implementation summary)
- Inline JSDoc comments in each hook file
