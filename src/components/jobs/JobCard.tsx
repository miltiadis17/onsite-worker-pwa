'use client'

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
  Button,
} from '@/components/ui'
import { JobStatusBadge } from './JobStatusBadge'
import type { Job } from '@/types/job'
import { format } from 'date-fns'
import { ru } from 'date-fns/locale'

interface JobCardProps {
  job: Job
  onViewDetails?: (jobId: string) => void
  onStartWork?: (jobId: string) => void
  onComplete?: (jobId: string) => void
}

export function JobCard({
  job,
  onViewDetails,
  onStartWork,
  onComplete,
}: JobCardProps) {
  const scheduledDate = new Date(job.scheduledAt)
  const formattedDate = format(scheduledDate, 'd MMMM yyyy, HH:mm', {
    locale: ru,
  })

  const handleViewDetails = () => {
    onViewDetails?.(job.id)
  }

  const handleStartWork = () => {
    onStartWork?.(job.id)
  }

  const handleComplete = () => {
    onComplete?.(job.id)
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <CardTitle className="truncate">{job.title}</CardTitle>
            <CardDescription className="mt-1.5">
              <div className="flex items-center gap-1 text-xs">
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 15 15"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="flex-shrink-0"
                >
                  <path
                    d="M7.5 0.875C5.49797 0.875 3.875 2.49797 3.875 4.5C3.875 6.50203 5.49797 8.125 7.5 8.125C9.50203 8.125 11.125 6.50203 11.125 4.5C11.125 2.49797 9.50203 0.875 7.5 0.875ZM7.5 7.125C6.05025 7.125 4.875 5.94975 4.875 4.5C4.875 3.05025 6.05025 1.875 7.5 1.875C8.94975 1.875 10.125 3.05025 10.125 4.5C10.125 5.94975 8.94975 7.125 7.5 7.125ZM1.5 13.5C1.5 13.7761 1.27614 14 1 14C0.723858 14 0.5 13.7761 0.5 13.5C0.5 10.4624 2.96243 8 6 8H9C12.0376 8 14.5 10.4624 14.5 13.5C14.5 13.7761 14.2761 14 14 14C13.7239 14 13.5 13.7761 13.5 13.5C13.5 11.0147 11.4853 9 9 9H6C3.51472 9 1.5 11.0147 1.5 13.5Z"
                    fill="currentColor"
                    fillRule="evenodd"
                    clipRule="evenodd"
                  />
                </svg>
                {job.customerName}
              </div>
              <div className="flex items-center gap-1 text-xs mt-1">
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 15 15"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="flex-shrink-0"
                >
                  <path
                    d="M7.5 0.875C5.49797 0.875 3.875 2.49797 3.875 4.5C3.875 6.50203 5.49797 8.125 7.5 8.125C9.50203 8.125 11.125 6.50203 11.125 4.5C11.125 2.49797 9.50203 0.875 7.5 0.875ZM4.875 4.5C4.875 3.05025 6.05025 1.875 7.5 1.875C8.94975 1.875 10.125 3.05025 10.125 4.5C10.125 5.94975 8.94975 7.125 7.5 7.125C6.05025 7.125 4.875 5.94975 4.875 4.5Z"
                    fill="currentColor"
                    fillRule="evenodd"
                    clipRule="evenodd"
                  />
                  <path
                    d="M1.5 13.5C1.5 10.4624 2.96243 8 6 8H9C12.0376 8 14.5 10.4624 14.5 13.5C14.5 13.7761 14.2761 14 14 14C13.7239 14 13.5 13.7761 13.5 13.5C13.5 11.0147 11.4853 9 9 9H6C3.51472 9 1.5 11.0147 1.5 13.5C1.5 13.7761 1.27614 14 1 14C0.723858 14 0.5 13.7761 0.5 13.5Z"
                    fill="currentColor"
                    fillRule="evenodd"
                    clipRule="evenodd"
                  />
                </svg>
                {job.address}
              </div>
              <div className="flex items-center gap-1 text-xs mt-1">
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 15 15"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="flex-shrink-0"
                >
                  <path
                    d="M4.5 1C4.77614 1 5 1.22386 5 1.5V2H10V1.5C10 1.22386 10.2239 1 10.5 1C10.7761 1 11 1.22386 11 1.5V2H12.5C13.3284 2 14 2.67157 14 3.5V12.5C14 13.3284 13.3284 14 12.5 14H2.5C1.67157 14 1 13.3284 1 12.5V3.5C1 2.67157 1.67157 2 2.5 2H4V1.5C4 1.22386 4.22386 1 4.5 1ZM10 3V3.5C10 3.77614 10.2239 4 10.5 4C10.7761 4 11 3.77614 11 3.5V3H12.5C12.7761 3 13 3.22386 13 3.5V5H2V3.5C2 3.22386 2.22386 3 2.5 3H4V3.5C4 3.77614 4.22386 4 4.5 4C4.77614 4 5 3.77614 5 3.5V3H10ZM2 6V12.5C2 12.7761 2.22386 13 2.5 13H12.5C12.7761 13 13 12.7761 13 12.5V6H2Z"
                    fill="currentColor"
                    fillRule="evenodd"
                    clipRule="evenodd"
                  />
                </svg>
                {formattedDate}
              </div>
            </CardDescription>
          </div>
          <JobStatusBadge status={job.status} />
        </div>
      </CardHeader>

      {job.description && (
        <CardContent>
          <p className="text-sm text-gray-600 line-clamp-2">
            {job.description}
          </p>
        </CardContent>
      )}

      <CardFooter className="flex gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={handleViewDetails}
          className="flex-1"
        >
          Подробнее
        </Button>
        {job.status === 'new' && onStartWork && (
          <Button
            variant="default"
            size="sm"
            onClick={handleStartWork}
            className="flex-1"
          >
            Начать работу
          </Button>
        )}
        {job.status === 'in_progress' && onComplete && (
          <Button
            variant="default"
            size="sm"
            onClick={handleComplete}
            className="flex-1"
          >
            Завершить
          </Button>
        )}
      </CardFooter>
    </Card>
  )
}
