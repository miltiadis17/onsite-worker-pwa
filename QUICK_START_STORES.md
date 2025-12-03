# Quick Start: Stores & State Management

## 🚀 Installation

Already installed! ✅
- Zustand: 4.5.7
- TanStack Query: 5.90.11
- React Query Devtools: 5.91.1

## 📝 Basic Usage

### 1. Setup QueryProvider (in root layout)

```tsx
// app/layout.tsx
import { QueryProvider } from '@/components/providers';

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        <QueryProvider>
          {children}
        </QueryProvider>
      </body>
    </html>
  );
}
```

### 2. Use Auth Store

```typescript
import { useAuthStore } from '@/store';

function Component() {
  // Get state
  const currentMaster = useAuthStore((state) => state.currentMaster);

  // Get action
  const setMaster = useAuthStore((state) => state.setMaster);

  // Use action
  const handleLogin = (master) => {
    setMaster(master);
  };
}
```

### 3. Use Sync Store

```typescript
import { useSyncStore, selectPendingCount } from '@/store';

function SyncBadge() {
  const pendingCount = useSyncStore(selectPendingCount);

  return <div>{pendingCount} pending</div>;
}
```

### 4. Show Toasts

```typescript
import { showSuccessToast, showErrorToast } from '@/store';

async function saveData() {
  try {
    await api.save();
    showSuccessToast('Saved!');
  } catch (error) {
    showErrorToast('Failed!');
  }
}
```

### 5. Use TanStack Query

```typescript
import { useQuery, useMutation } from '@tanstack/react-query';
import { jobsApi } from '@/lib/api';

function JobsList() {
  // Fetch data
  const { data: jobs, isLoading } = useQuery({
    queryKey: ['jobs'],
    queryFn: () => jobsApi.getAll('master-1'),
  });

  // Mutate data
  const mutation = useMutation({
    mutationFn: jobsApi.updateStatus,
  });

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

## 📦 What's Available

### Stores
- `useAuthStore` - Authentication (current master)
- `useSyncStore` - Sync status and queue
- `useUIStore` - UI state (toasts, modals, loading)

### Providers
- `QueryProvider` - TanStack Query configuration

### Utilities
- `showSuccessToast(message)` - Success notification
- `showErrorToast(message)` - Error notification
- `showWarningToast(message)` - Warning notification
- `showInfoToast(message)` - Info notification

## 🎯 Common Patterns

### Pattern 1: Authenticated Query

```typescript
import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/store';
import { jobsApi } from '@/lib/api';

function useJobs() {
  const masterId = useAuthStore((state) => state.currentMaster?.id);

  return useQuery({
    queryKey: ['jobs', masterId],
    queryFn: () => jobsApi.getAll(masterId!),
    enabled: !!masterId, // Only fetch if authenticated
  });
}
```

### Pattern 2: Mutation with Toast

```typescript
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { showSuccessToast, showErrorToast } from '@/store';
import { reportsApi } from '@/lib/api';

function useCreateReport() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: reportsApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['jobs'] });
      showSuccessToast('Report created!');
    },
    onError: () => {
      showErrorToast('Failed to create report');
    },
  });
}
```

### Pattern 3: Online Status

```typescript
import { useUIStore } from '@/store';
import { useEffect } from 'react';

function useOnlineStatus() {
  const setOnlineStatus = useUIStore((state) => state.setOnlineStatus);

  useEffect(() => {
    const handleOnline = () => setOnlineStatus(true);
    const handleOffline = () => setOnlineStatus(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [setOnlineStatus]);
}
```

### Pattern 4: Sync Status Display

```typescript
import { useSyncStore } from '@/store';

function SyncStatus() {
  const isSyncing = useSyncStore((state) => state.isSyncing);
  const pendingCount = useSyncStore((state) => state.pendingCount);
  const lastSyncAt = useSyncStore((state) => state.lastSyncAt);

  return (
    <div>
      {isSyncing ? '⏳ Syncing...' : '✓ Synced'}
      {pendingCount > 0 && <span> ({pendingCount} pending)</span>}
      {lastSyncAt && <div>Last sync: {lastSyncAt}</div>}
    </div>
  );
}
```

## 🔍 Debugging

### React Query Devtools

Automatically available in development at the bottom of your app.

Shows:
- All queries and their states
- Cache contents
- Network requests
- Refetch controls

### Zustand State

```typescript
// In browser console or code
console.log(useAuthStore.getState());
console.log(useSyncStore.getState());
console.log(useUIStore.getState());
```

### Subscribe to Changes

```typescript
// Watch for auth changes
const unsubscribe = useAuthStore.subscribe(
  (state) => console.log('Auth changed:', state)
);

// Clean up
unsubscribe();
```

## 📚 Documentation

- **Full Documentation**: `STORES_IMPLEMENTATION.md`
- **Store Details**: `src/store/README.md`
- **15 Examples**: `src/store/examples.ts`
- **Provider Guide**: `src/components/providers/README.md`

## 💡 Tips

1. **Use Selectors** - Better performance
   ```typescript
   // Good
   const masterId = useAuthStore((state) => state.currentMaster?.id);

   // Bad
   const { currentMaster } = useAuthStore();
   const masterId = currentMaster?.id;
   ```

2. **Enable Queries Conditionally**
   ```typescript
   useQuery({
     queryKey: ['data'],
     queryFn: fetchData,
     enabled: isReady, // Only fetch when ready
   });
   ```

3. **Invalidate After Mutations**
   ```typescript
   onSuccess: () => {
     queryClient.invalidateQueries({ queryKey: ['jobs'] });
   }
   ```

4. **Use Outside Components**
   ```typescript
   // In services or utilities
   import { useAuthStore } from '@/store';

   export function getCurrentMasterId() {
     return useAuthStore.getState().currentMaster?.id;
   }
   ```

## ✅ Checklist

- [x] Zustand 4.5.7 installed
- [x] TanStack Query 5.90.11 installed
- [x] React Query Devtools 5.91.1 installed
- [x] authStore created
- [x] syncStore created
- [x] uiStore created
- [x] QueryProvider created
- [x] TypeScript types verified
- [x] Documentation complete

## 🚀 Ready to Use!

All stores and providers are ready for integration. Start by wrapping your app in QueryProvider and using the stores in your components!
