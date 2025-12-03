# Zustand Stores & TanStack Query Implementation

## Overview

Successfully implemented complete state management solution using Zustand 4.5.5 for client state and TanStack Query 5.62.7 for server state.

## ✅ What Was Implemented

### 1. Zustand Stores

#### authStore.ts
**Purpose:** Manages current technician (master) authentication state.

**Features:**
- ✅ Persistent storage with localStorage (using Zustand persist middleware)
- ✅ Current master state management
- ✅ Authentication helper methods
- ✅ Type-safe with TypeScript
- ✅ Exported selectors for optimized re-renders

**API:**
```typescript
interface AuthState {
  currentMaster: Master | null;
  setMaster: (master: Master) => void;
  clearMaster: () => void;
  isAuthenticated: () => boolean;
}

// Selectors
selectCurrentMaster(state)
selectMasterId(state)
selectMasterName(state)
selectIsAuthenticated(state)
```

**Usage:**
```typescript
import { useAuthStore, selectMasterId } from '@/store';

const masterId = useAuthStore(selectMasterId);
const setMaster = useAuthStore((state) => state.setMaster);
```

#### syncStore.ts
**Purpose:** Manages synchronization status and queue.

**Features:**
- ✅ Sync status tracking (isSyncing, lastSyncAt, lastSyncError)
- ✅ Queue management (pending/failed counts)
- ✅ Individual item tracking with retry counts
- ✅ Batch status updates
- ✅ Queue item operations (add, remove, increment retry)

**API:**
```typescript
interface SyncState {
  isSyncing: boolean;
  lastSyncAt: string | null;
  lastSyncError: string | null;
  pendingCount: number;
  failedCount: number;
  queueItems: SyncQueueItem[];

  // Actions...
}

// Selectors
selectIsSyncing(state)
selectPendingCount(state)
selectHasPendingItems(state)
// ... more
```

**Usage:**
```typescript
import { useSyncStore, selectPendingCount } from '@/store';

const pendingCount = useSyncStore(selectPendingCount);
const updateSyncStatus = useSyncStore((state) => state.updateSyncStatus);

updateSyncStatus({
  pendingCount: 0,
  lastSyncAt: new Date().toISOString(),
});
```

#### uiStore.ts
**Purpose:** Manages UI state (toasts, modals, loading, online status).

**Features:**
- ✅ Toast notification system with auto-dismiss
- ✅ Modal management with props
- ✅ PWA install prompt state
- ✅ Global loading indicator
- ✅ Online/offline status tracking
- ✅ Convenience action creators for toasts

**API:**
```typescript
interface UIState {
  toasts: Toast[];
  modals: Modal[];
  isInstallPromptVisible: boolean;
  deferredPrompt: any | null;
  globalLoading: boolean;
  isOnline: boolean;

  // Actions...
}

// Convenience functions
showSuccessToast(message)
showErrorToast(message)
showWarningToast(message)
showInfoToast(message)
```

**Usage:**
```typescript
import { showSuccessToast, showErrorToast } from '@/store';

// Can be used anywhere, even outside React components
showSuccessToast('Data saved!');
showErrorToast('Operation failed');
```

### 2. TanStack Query Provider

#### QueryProvider.tsx
**Purpose:** Wraps the app with TanStack Query provider and configuration.

**Features:**
- ✅ Optimal offline-first defaults
- ✅ Automatic retry with exponential backoff
- ✅ Smart refetch on window focus and reconnect
- ✅ 5-minute stale time, 30-minute cache time
- ✅ React Query Devtools (development only)
- ✅ Error handling (no throwing in render)

**Configuration:**
```typescript
defaultOptions: {
  queries: {
    staleTime: 5 * 60 * 1000,      // 5 minutes
    gcTime: 30 * 60 * 1000,         // 30 minutes
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
    retry: 3 (with smart 404 detection),
    retryDelay: exponential backoff,
  },
  mutations: {
    retry: 2 (no retry on 4xx errors),
  },
}
```

**Usage:**
```typescript
// In app/layout.tsx or _app.tsx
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

## 📁 File Structure

```
src/
├── store/
│   ├── authStore.ts       # Authentication state
│   ├── syncStore.ts       # Sync status & queue
│   ├── uiStore.ts         # UI state (toasts, modals)
│   ├── index.ts           # Barrel export
│   ├── examples.ts        # 15 usage examples
│   └── README.md          # Store documentation
│
└── components/providers/
    ├── QueryProvider.tsx  # TanStack Query setup
    └── index.ts           # Barrel export
```

## 🎯 Key Features

### 1. Type Safety
All stores are fully typed with TypeScript:
```typescript
// Autocomplete and type checking
const master = useAuthStore((state) => state.currentMaster); // Master | null
```

### 2. Performance Optimized
Selectors prevent unnecessary re-renders:
```typescript
// ✅ Only re-renders when masterId changes
const masterId = useAuthStore(selectMasterId);

// ❌ Re-renders on any auth store change
const { currentMaster } = useAuthStore();
```

### 3. Persistence
Auth state persists across sessions:
```typescript
// Automatically saves to localStorage as 'onsite-auth'
setMaster({ id: '1', name: 'John' });

// Automatically loads on app start
```

### 4. DevTools Support
React Query Devtools in development:
- View query cache
- Inspect query states
- Debug refetch behavior
- Monitor network requests

### 5. Outside React Access
Zustand stores can be accessed outside components:
```typescript
// In a service file
import { useAuthStore, showSuccessToast } from '@/store';

export function logoutUser() {
  useAuthStore.getState().clearMaster();
  showSuccessToast('Logged out');
}
```

## 🔄 State Management Architecture

### Server State (TanStack Query)
- Jobs from API
- Reports from API
- Materials from API
- Masters from API

### Client State (Zustand)
- Current technician (auth)
- Sync status and queue
- UI state (toasts, modals, loading)
- Online/offline status

### Integration Example
```typescript
import { useQuery } from '@tanstack/react-query';
import { useAuthStore, selectMasterId } from '@/store';
import { jobsApi } from '@/lib/api';

function useJobs() {
  const masterId = useAuthStore(selectMasterId);

  return useQuery({
    queryKey: ['jobs', masterId],
    queryFn: () => jobsApi.getAll(masterId!),
    enabled: !!masterId, // Only fetch if authenticated
  });
}
```

## 📚 Usage Examples

### Example 1: Authentication Flow
```typescript
import { useAuthStore } from '@/store';
import { useRouter } from 'next/navigation';

function TechnicianSelector() {
  const setMaster = useAuthStore((state) => state.setMaster);
  const router = useRouter();

  const handleSelect = (master: Master) => {
    setMaster(master);
    router.push('/jobs');
  };

  return <MasterList onSelect={handleSelect} />;
}
```

### Example 2: Sync Status Widget
```typescript
import { useSyncStore, selectPendingCount } from '@/store';

function SyncBadge() {
  const pendingCount = useSyncStore(selectPendingCount);

  if (pendingCount === 0) return null;

  return <Badge>{pendingCount} pending</Badge>;
}
```

### Example 3: Toast Notifications
```typescript
import { showSuccessToast, showErrorToast } from '@/store';

async function saveReport(data: Report) {
  try {
    await reportsApi.create(data);
    showSuccessToast('Report saved!');
  } catch (error) {
    showErrorToast('Failed to save report');
  }
}
```

### Example 4: Online Status Indicator
```typescript
import { useUIStore, selectIsOnline } from '@/store';

function StatusBar() {
  const isOnline = useUIStore(selectIsOnline);

  return (
    <div className={isOnline ? 'online' : 'offline'}>
      {isOnline ? '🟢 Online' : '🔴 Offline'}
    </div>
  );
}
```

### Example 5: TanStack Query with Store
```typescript
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuthStore, showSuccessToast } from '@/store';
import { jobsApi } from '@/lib/api';

function useUpdateJobStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: JobStatus }) =>
      jobsApi.updateStatus(id, status),

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['jobs'] });
      showSuccessToast('Job status updated');
    },
  });
}
```

## 🧪 Testing

Stores are easy to test:
```typescript
import { useAuthStore } from '@/store/authStore';

describe('authStore', () => {
  beforeEach(() => {
    // Reset store
    useAuthStore.setState({ currentMaster: null });
  });

  it('should set master', () => {
    const master = { id: '1', name: 'Test' };
    useAuthStore.getState().setMaster(master);

    expect(useAuthStore.getState().currentMaster).toEqual(master);
  });
});
```

## 📊 Store Communication

Stores can interact with each other:
```typescript
// In a service
import { useAuthStore, useSyncStore, showErrorToast } from '@/store';

export async function syncReports() {
  const masterId = useAuthStore.getState().currentMaster?.id;

  if (!masterId) {
    showErrorToast('Not authenticated');
    return;
  }

  useSyncStore.getState().setSyncing(true);

  try {
    // ... sync logic
  } catch (error) {
    showErrorToast('Sync failed');
  } finally {
    useSyncStore.getState().setSyncing(false);
  }
}
```

## 🚀 Next Steps

The state management layer is complete and ready for:
1. Integration with custom hooks (`src/hooks/`)
2. Connection with offline sync layer (`src/lib/offline/sync.ts`)
3. Usage in React components (pages, layouts)
4. Root layout provider setup

## 📝 Best Practices

1. **Use Selectors** - Prevents unnecessary re-renders
2. **Slice State** - Only subscribe to what you need
3. **Keep Stores Simple** - Complex logic goes in services
4. **Use Outside Components** - Leverage Zustand's flexibility
5. **Combine with TanStack Query** - Clear separation of concerns

## 🎉 Status

**Implementation Status:** ✅ Complete
**TypeScript Check:** ✅ Passing
**Dependencies Installed:** ✅ Yes
- Zustand 4.5.5
- TanStack Query 5.62.7
- React Query Devtools installed

**Ready for Integration:** ✅ Yes
**Documentation:** ✅ Complete (README + 15 examples)

## 📖 Additional Resources

- `src/store/README.md` - Detailed store documentation
- `src/store/examples.ts` - 15 practical usage examples
- Zustand docs: https://zustand-demo.pmnd.rs/
- TanStack Query docs: https://tanstack.com/query/latest
