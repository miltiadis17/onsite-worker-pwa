# Quick Start: Custom Hooks

## 🚀 Basic Usage

### 1. Check Online Status
```typescript
import { useOnlineStatus } from '@/hooks';

function StatusIndicator() {
  const isOnline = useOnlineStatus();
  return <div>{isOnline ? '🟢 Online' : '🔴 Offline'}</div>;
}
```

### 2. Display Jobs List
```typescript
import { useJobs } from '@/hooks';
import { useAuthStore } from '@/store';

function JobsList() {
  const masterId = useAuthStore((state) => state.currentMaster?.id);
  const { data: jobs, isLoading } = useJobs(masterId);

  if (isLoading) return <div>Loading...</div>;

  return (
    <div>
      {jobs?.map(job => (
        <div key={job.id}>{job.title}</div>
      ))}
    </div>
  );
}
```

### 3. Create a Report
```typescript
import { useCreateReport } from '@/hooks';

function ReportForm({ jobId, masterId }) {
  const createReport = useCreateReport();

  const handleSubmit = (data) => {
    createReport.mutate({
      jobId,
      masterId,
      description: data.description,
      materialsUsed: data.materials,
      photos: [],
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* form fields */}
      <button disabled={createReport.isPending}>
        {createReport.isPending ? 'Saving...' : 'Save'}
      </button>
    </form>
  );
}
```

### 4. Select Materials
```typescript
import { useMaterials } from '@/hooks';

function MaterialSelector() {
  const { data: materials } = useMaterials();

  return (
    <select>
      {materials?.map(m => (
        <option key={m.id} value={m.id}>
          {m.name} ({m.unit})
        </option>
      ))}
    </select>
  );
}
```

### 5. Sync Status Widget
```typescript
import { useSyncStatus, useSync } from '@/hooks';

function SyncWidget() {
  const { isSyncing, pendingCount } = useSyncStatus();
  const { sync } = useSync();

  return (
    <div>
      {isSyncing && <span>⏳ Syncing...</span>}
      {pendingCount > 0 && (
        <>
          <span>{pendingCount} pending</span>
          <button onClick={sync}>Sync Now</button>
        </>
      )}
    </div>
  );
}
```

## 🔧 Setup Auto-Sync

Add to your root layout:

```typescript
// app/layout.tsx
import { QueryProvider } from '@/components/providers';
import { useAutoSync, useSyncInterval } from '@/hooks';

function RootLayoutContent({ children }) {
  useAutoSync(); // Auto-sync on reconnect
  useSyncInterval(5 * 60 * 1000); // Sync every 5 minutes

  return <>{children}</>;
}

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        <QueryProvider>
          <RootLayoutContent>{children}</RootLayoutContent>
        </QueryProvider>
      </body>
    </html>
  );
}
```

## 📋 Common Patterns

### Pattern 1: Update Job Status
```typescript
import { useUpdateJobStatus } from '@/hooks';

const updateStatus = useUpdateJobStatus();

updateStatus.mutate({
  jobId: 'job-1',
  status: 'completed',
});
```

### Pattern 2: Search Materials
```typescript
import { useMaterialSearch } from '@/hooks';
import { useState } from 'react';

function MaterialSearch() {
  const [query, setQuery] = useState('');
  const { data: results } = useMaterialSearch(query);

  return (
    <>
      <input value={query} onChange={e => setQuery(e.target.value)} />
      {results?.map(m => <div key={m.id}>{m.name}</div>)}
    </>
  );
}
```

### Pattern 3: Filter Jobs by Status
```typescript
import { useJobsByStatus } from '@/hooks';

const { data: activeJobs } = useJobsByStatus(masterId, 'in_progress');
const { data: completedJobs } = useJobsByStatus(masterId, 'completed');
```

### Pattern 4: Display Today's Jobs
```typescript
import { useTodayJobs } from '@/hooks';

const { data: todayJobs } = useTodayJobs(masterId);
```

### Pattern 5: Get Report Statistics
```typescript
import { useReportStats } from '@/hooks';

const { data: stats } = useReportStats(masterId);
// { total: 10, synced: 8, pending: 2, failed: 0 }
```

## 🎯 All Available Hooks

### Network
- `useOnlineStatus()` - Online/offline status
- `useNetworkStatus()` - Enhanced network info

### Jobs
- `useJobs(masterId)` - All jobs
- `useJob(jobId)` - Single job
- `useUpdateJobStatus()` - Update status
- `useJobsByStatus(masterId, status)` - Filter by status
- `useTodayJobs(masterId)` - Today's jobs

### Reports
- `useReports(masterId)` - All reports
- `useReportsByJob(jobId)` - Job reports
- `useCreateReport()` - Create report
- `usePendingReports()` - Pending reports
- `useReportStats(masterId)` - Statistics

### Materials
- `useMaterials()` - All materials
- `useMaterial(id)` - Single material
- `useMaterialsByIds(ids)` - Multiple materials
- `useMaterialsLookup()` - Lookup map
- `useMaterialSearch(query)` - Search
- `useMaterialsGrouped()` - Grouped alphabetically

### Sync
- `useSync()` - Manual sync
- `useAutoSync()` - Auto-sync on reconnect
- `useSyncInterval(ms)` - Periodic sync
- `useSyncStatus()` - Sync status
- `useRetryFailedReports()` - Retry failed

## 💡 Tips

1. **Always check loading state:**
   ```typescript
   if (isLoading) return <Skeleton />;
   ```

2. **Handle errors:**
   ```typescript
   if (error) return <Error message={error.message} />;
   ```

3. **Provide feedback:**
   ```typescript
   <button disabled={mutation.isPending}>
     {mutation.isPending ? 'Saving...' : 'Save'}
   </button>
   ```

4. **Use with auth store:**
   ```typescript
   const masterId = useAuthStore((state) => state.currentMaster?.id);
   ```

5. **Conditional fetching:**
   ```typescript
   const { data } = useJobs(masterId); // Enabled only if masterId exists
   ```

## 📚 Documentation

- **Full Guide:** `HOOKS_IMPLEMENTATION.md`
- **Detailed Docs:** `src/hooks/README.md`
- **Examples in code:** JSDoc comments in each hook

## ✅ Checklist

- [ ] Import hooks in your components
- [ ] Set up `useAutoSync()` in root layout
- [ ] Wrap app in `QueryProvider`
- [ ] Use `useOnlineStatus()` for status indicator
- [ ] Use `useJobs()` in jobs list
- [ ] Use `useCreateReport()` in report form
- [ ] Use `useSyncStatus()` in sync widget
- [ ] Handle loading and error states

## 🎉 You're Ready!

All hooks are implemented, tested, and documented. Start building your components!
