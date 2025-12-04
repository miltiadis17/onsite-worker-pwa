'use client'

import { AppHeader } from './AppHeader'
import { AppNav } from './AppNav'
import { Toaster } from '@/components/ui/toaster'
import { useAutoSync, useSyncInterval } from '@/hooks/useSync'

interface AppLayoutProps {
  children: React.ReactNode
  showHeader?: boolean
  showNav?: boolean
  enableAutoSync?: boolean
  syncInterval?: number // milliseconds
}

export function AppLayout({
  children,
  showHeader = true,
  showNav = true,
  enableAutoSync = true,
  syncInterval = 5 * 60 * 1000, // 5 minutes by default
}: AppLayoutProps) {
  // Auto-sync on reconnect (always call hooks, pass condition to the hook)
  useAutoSync(enableAutoSync)

  // Periodic sync (always call hooks, pass condition to the hook)
  useSyncInterval(enableAutoSync && syncInterval > 0 ? syncInterval : 0)

  return (
    <div className="flex min-h-screen flex-col bg-gray-50">
      {/* Header */}
      {showHeader && <AppHeader />}

      {/* Main Content */}
      <main
        className={`flex-1 ${showHeader ? 'pt-0' : ''} ${showNav ? 'pb-20' : ''}`}
      >
        <div className="container mx-auto px-4 py-6">{children}</div>
      </main>

      {/* Bottom Navigation */}
      {showNav && <AppNav />}

      {/* Toast Notifications */}
      <Toaster />
    </div>
  )
}
