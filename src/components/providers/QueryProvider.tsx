'use client'

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { useState, type ReactNode } from 'react'

/**
 * QueryProvider
 *
 * Wraps the app with TanStack Query (React Query) provider.
 * Configures query client with offline-first defaults.
 */

interface QueryProviderProps {
  children: ReactNode
}

export function QueryProvider({ children }: QueryProviderProps) {
  // Create QueryClient inside component to avoid sharing between requests
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            // Stale time - how long data is considered fresh
            staleTime: 5 * 60 * 1000, // 5 minutes

            // Cache time (gcTime in v5) - how long unused data stays in cache
            gcTime: 30 * 60 * 1000, // 30 minutes

            // Refetch on window focus
            refetchOnWindowFocus: true,

            // Refetch on reconnect
            refetchOnReconnect: true,

            // Retry failed requests
            retry: (failureCount, error: any) => {
              // Don't retry on 404
              if (error?.response?.status === 404) {
                return false
              }
              // Retry up to 3 times for other errors
              return failureCount < 3
            },

            // Exponential backoff for retries
            retryDelay: attemptIndex =>
              Math.min(1000 * 2 ** attemptIndex, 30000),

            // Don't throw errors in render
            throwOnError: false,
          },
          mutations: {
            // Retry mutations on failure
            retry: (failureCount, error: any) => {
              // Don't retry on client errors (4xx)
              if (
                error?.response?.status >= 400 &&
                error?.response?.status < 500
              ) {
                return false
              }
              // Retry up to 2 times for server errors
              return failureCount < 2
            },

            // Don't throw errors in render
            throwOnError: false,
          },
        },
      })
  )

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      {/* React Query Devtools - only in development */}
      {process.env.NODE_ENV === 'development' && (
        <ReactQueryDevtools initialIsOpen={false} position="bottom" />
      )}
    </QueryClientProvider>
  )
}

export default QueryProvider
