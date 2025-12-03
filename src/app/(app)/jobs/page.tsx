'use client'

import { useState } from 'react'
import { JobList } from '@/components/jobs/JobList'
import { Button } from '@/components/ui'
import type { JobStatus } from '@/types/job'

export default function JobsPage() {
  const [filter, setFilter] = useState<'all' | JobStatus>('all')

  const filters: { value: 'all' | JobStatus; label: string }[] = [
    { value: 'all', label: 'Все' },
    { value: 'new', label: 'Новые' },
    { value: 'in_progress', label: 'В работе' },
    { value: 'completed', label: 'Завершённые' },
  ]

  return (
    <div className="space-y-4">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Мои заявки</h1>
        <p className="text-sm text-gray-500 mt-1">
          Управляйте вашими заявками на выполнение работ
        </p>
      </div>

      {/* Filters */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {filters.map(f => (
          <Button
            key={f.value}
            variant={filter === f.value ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilter(f.value)}
            className="whitespace-nowrap"
          >
            {f.label}
          </Button>
        ))}
      </div>

      {/* Jobs List */}
      <JobList filter={filter} />
    </div>
  )
}
