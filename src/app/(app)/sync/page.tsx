'use client'

import { SyncStatusWidget } from '@/components/sync/SyncStatusWidget'
import { SyncQueue } from '@/components/sync/SyncQueue'

export default function SyncPage() {
  return (
    <div className="container mx-auto p-4 max-w-4xl space-y-4">
      {/* Page Title */}
      <div>
        <h1 className="text-2xl font-bold mb-2">Синхронизация</h1>
        <p className="text-gray-600 text-sm">
          Управление синхронизацией данных с сервером
        </p>
      </div>

      {/* Sync Status */}
      <SyncStatusWidget showDetails />

      {/* Sync Queue */}
      <SyncQueue />
    </div>
  )
}
