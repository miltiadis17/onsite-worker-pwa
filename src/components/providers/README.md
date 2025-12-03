# Providers Documentation

## QueryProvider

TanStack Query (React Query) provider for server state management.

### Features

- **Offline-First Configuration** - Optimized for PWA offline functionality
- **Smart Caching** - 5-minute stale time, 30-minute cache time
- **Automatic Refetch** - On window focus and reconnect
- **Retry Logic** - Exponential backoff with smart error handling
- **DevTools** - React Query Devtools in development mode

### Setup

Wrap your app in the QueryProvider:

```tsx
// In app/layout.tsx (Next.js 14 App Router)
import { QueryProvider } from '@/components/providers';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <QueryProvider>
          {children}
        </QueryProvider>
      </body>
    </html>
  );
}
```

Or in pages/_app.tsx (Next.js Pages Router):

```tsx
import { QueryProvider } from '@/components/providers';
import type { AppProps } from 'next/app';

export default function App({ Component, pageProps }: AppProps) {
  return (
    <QueryProvider>
      <Component {...pageProps} />
    </QueryProvider>
  );
}
```

### Configuration Details

#### Query Defaults

```typescript
{
  staleTime: 5 * 60 * 1000,      // 5 minutes - data is fresh for 5 min
  gcTime: 30 * 60 * 1000,         // 30 minutes - cache persists for 30 min
  refetchOnWindowFocus: true,     // Refetch when user returns to tab
  refetchOnReconnect: true,       // Refetch when internet reconnects
  retry: 3,                       // Retry failed requests up to 3 times
  retryDelay: exponential,        // 1s, 2s, 4s, ...
}
```

#### Mutation Defaults

```typescript
{
  retry: 2,                       // Retry mutations up to 2 times
  // No retry on 4xx errors (client errors)
}
```

### Usage with Hooks

```typescript
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { jobsApi } from '@/lib/api';

// Fetch data
function useJobs(masterId: string) {
  return useQuery({
    queryKey: ['jobs', masterId],
    queryFn: () => jobsApi.getAll(masterId),
  });
}

// Mutate data
function useCreateReport() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: reportsApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['jobs'] });
    },
  });
}
```

### DevTools

React Query Devtools are automatically included in development mode:
- Shows all queries and their states
- Cache inspection
- Query invalidation
- Manual refetch
- Network request monitoring

Access at the bottom of your app in development.

### Offline Support

The QueryProvider is configured to work seamlessly with offline-first architecture:

1. **Cached Data** - Returns cached data immediately while refetching
2. **Background Updates** - Silent updates when online
3. **Retry on Reconnect** - Automatically retries failed requests
4. **Error Handling** - Graceful error states

### Integration with Stores

QueryProvider works alongside Zustand stores:

```typescript
import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/store';
import { jobsApi } from '@/lib/api';

function JobsList() {
  const masterId = useAuthStore((state) => state.currentMaster?.id);

  const { data: jobs, isLoading } = useQuery({
    queryKey: ['jobs', masterId],
    queryFn: () => jobsApi.getAll(masterId!),
    enabled: !!masterId, // Only fetch if authenticated
  });

  // ...
}
```

## Future Providers

Additional providers can be added here:

- `ToastProvider` - For toast notifications
- `ModalProvider` - For modal management
- `ThemeProvider` - For dark/light mode
- `OnlineStatusProvider` - For online/offline detection

Example structure:

```tsx
export default function RootLayout({ children }) {
  return (
    <QueryProvider>
      <ToastProvider>
        <ModalProvider>
          {children}
        </ModalProvider>
      </ToastProvider>
    </QueryProvider>
  );
}
```
