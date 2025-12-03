# Zustand Stores Documentation

This directory contains all Zustand stores for state management in the On-Site Worker PWA.

## Stores Overview

### 1. authStore.ts
Manages authentication state (current technician/master).

**Features:**
- Persists to localStorage
- Current master state
- Authentication helpers

**Usage:**
```typescript
import { useAuthStore } from '@/store';

function Component() {
  const currentMaster = useAuthStore((state) => state.currentMaster);
  const setMaster = useAuthStore((state) => state.setMaster);
  const clearMaster = useAuthStore((state) => state.clearMaster);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated());

  // Or use selectors
  const masterId = useAuthStore(selectMasterId);
}
```

### 2. syncStore.ts
Manages synchronization status and queue.

**Features:**
- Sync status tracking
- Pending/failed counts
- Queue management
- Retry logic

**Usage:**
```typescript
import { useSyncStore } from '@/store';

function Component() {
  const isSyncing = useSyncStore((state) => state.isSyncing);
  const pendingCount = useSyncStore((state) => state.pendingCount);
  const queueItems = useSyncStore((state) => state.queueItems);

  const setSyncing = useSyncStore((state) => state.setSyncing);
  const updateSyncStatus = useSyncStore((state) => state.updateSyncStatus);
}
```

### 3. uiStore.ts
Manages UI state (toasts, modals, loading, online status).

**Features:**
- Toast notifications
- Modal management
- PWA install prompt
- Global loading state
- Online/offline status

**Usage:**
```typescript
import { useUIStore, showSuccessToast, showErrorToast } from '@/store';

function Component() {
  const toasts = useUIStore((state) => state.toasts);
  const isOnline = useUIStore((state) => state.isOnline);
  const globalLoading = useUIStore((state) => state.globalLoading);

  const addToast = useUIStore((state) => state.addToast);
  const openModal = useUIStore((state) => state.openModal);

  // Or use convenience functions
  showSuccessToast('Operation successful!');
  showErrorToast('Something went wrong');
}
```

## Store Architecture

All stores follow these patterns:

1. **TypeScript First** - Full type safety
2. **Selectors** - Exported selectors for better performance
3. **Action Creators** - Clear action methods
4. **Persistence** (where needed) - Using Zustand persist middleware

## Best Practices

### 1. Use Selectors
```typescript
// Good - only re-renders when masterId changes
const masterId = useAuthStore(selectMasterId);

// Bad - re-renders on any auth store change
const { currentMaster } = useAuthStore();
```

### 2. Avoid Derived State
```typescript
// Good - compute derived state in component
const isAuthenticated = useAuthStore((state) => state.currentMaster !== null);

// Bad - storing derived state in store
```

### 3. Keep Actions Simple
```typescript
// Good - simple state updates
setMaster: (master) => set({ currentMaster: master })

// Avoid - complex logic in store actions (move to services)
```

### 4. Use Outside Components
```typescript
// Zustand allows accessing store outside React components
import { useAuthStore, showSuccessToast } from '@/store';

// In a service file
export function logoutUser() {
  useAuthStore.getState().clearMaster();
  showSuccessToast('Logged out successfully');
}
```

## Integration with TanStack Query

Stores complement TanStack Query:
- **TanStack Query**: Server state (jobs, reports, materials)
- **Zustand**: Client state (auth, UI, sync status)

```typescript
import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/store';
import { jobsApi } from '@/lib/api';

function useJobs() {
  const masterId = useAuthStore(selectMasterId);

  return useQuery({
    queryKey: ['jobs', masterId],
    queryFn: () => jobsApi.getAll(masterId!),
    enabled: !!masterId,
  });
}
```

## Store Communication

Stores can interact with each other:

```typescript
// In syncStore
import { showErrorToast } from './uiStore';

export const useSyncStore = create((set) => ({
  sync: async () => {
    try {
      // ... sync logic
    } catch (error) {
      showErrorToast('Sync failed');
      set({ lastSyncError: error.message });
    }
  },
}));
```

## Testing

Stores are easy to test:

```typescript
import { useAuthStore } from '@/store/authStore';

describe('authStore', () => {
  beforeEach(() => {
    // Reset store before each test
    useAuthStore.setState({ currentMaster: null });
  });

  it('should set master', () => {
    const master = { id: '1', name: 'Test' };
    useAuthStore.getState().setMaster(master);

    expect(useAuthStore.getState().currentMaster).toEqual(master);
  });
});
```

## Performance Tips

1. **Slice State** - Only subscribe to what you need
2. **Use Selectors** - Prevent unnecessary re-renders
3. **Memoize Selectors** - For complex computations
4. **Batch Updates** - Use set() once for multiple changes

```typescript
// Good - single update
set({ isSyncing: true, pendingCount: 5, lastSyncAt: Date.now() });

// Bad - multiple updates trigger multiple renders
set({ isSyncing: true });
set({ pendingCount: 5 });
set({ lastSyncAt: Date.now() });
```

## Debugging

### Zustand Devtools
```typescript
import { devtools } from 'zustand/middleware';

export const useStore = create(
  devtools((set) => ({
    // ... your store
  }), { name: 'MyStore' })
);
```

### Manual Inspection
```typescript
// Access current state anywhere
console.log(useAuthStore.getState());
```

### Subscribe to Changes
```typescript
useAuthStore.subscribe(
  (state) => console.log('Auth state changed:', state)
);
```
