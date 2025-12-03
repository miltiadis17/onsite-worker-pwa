'use client'

import { useJob, useUpdateJobStatus } from '@/hooks/useJobs'
import { useReportsByJob } from '@/hooks/useReports'
import { useUIStore } from '@/store/uiStore'
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Button,
  Skeleton,
  Badge,
} from '@/components/ui'
import { JobStatusBadge } from './JobStatusBadge'
import { format } from 'date-fns'
import { ru } from 'date-fns/locale'
import { useRouter } from 'next/navigation'

interface JobDetailsProps {
  jobId: string
}

export function JobDetails({ jobId }: JobDetailsProps) {
  const router = useRouter()
  const addToast = useUIStore(state => state.addToast)

  const { data: job, isLoading: jobLoading, error: jobError } = useJob(jobId)
  const { data: reports, isLoading: reportsLoading } = useReportsByJob(jobId)
  const updateStatus = useUpdateJobStatus()

  const handleStartWork = async () => {
    if (!job) return
    try {
      await updateStatus.mutateAsync({
        jobId: job.id,
        status: 'in_progress',
      })
      addToast('success', 'Работа начата')
    } catch (error) {
      addToast('error', 'Не удалось начать работу')
    }
  }

  const handleCreateReport = () => {
    router.push(`/jobs/${jobId}/report`)
  }

  const handleBack = () => {
    router.back()
  }

  // Loading state
  if (jobLoading) {
    return (
      <div className="space-y-4">
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-3/4 mb-2" />
            <Skeleton className="h-4 w-1/2" />
          </CardHeader>
          <CardContent className="space-y-4">
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-10 w-full" />
          </CardContent>
        </Card>
      </div>
    )
  }

  // Error state
  if (jobError || !job) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center text-red-600">
            <p className="font-semibold">Ошибка загрузки заявки</p>
            <p className="text-sm mt-1">
              {jobError?.message || 'Заявка не найдена'}
            </p>
            <Button variant="outline" onClick={handleBack} className="mt-4">
              Назад
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  const scheduledDate = new Date(job.scheduledAt)
  const formattedDate = format(scheduledDate, 'd MMMM yyyy, HH:mm', {
    locale: ru,
  })

  return (
    <div className="space-y-4">
      {/* Job Info Card */}
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <CardTitle>{job.title}</CardTitle>
              <CardDescription className="mt-2 space-y-1">
                <div className="flex items-center gap-2">
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 15 15"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M7.5 0.875C5.49797 0.875 3.875 2.49797 3.875 4.5C3.875 6.50203 5.49797 8.125 7.5 8.125C9.50203 8.125 11.125 6.50203 11.125 4.5C11.125 2.49797 9.50203 0.875 7.5 0.875ZM4.875 4.5C4.875 3.05025 6.05025 1.875 7.5 1.875C8.94975 1.875 10.125 3.05025 10.125 4.5C10.125 5.94975 8.94975 7.125 7.5 7.125C6.05025 7.125 4.875 5.94975 4.875 4.5Z"
                      fill="currentColor"
                      fillRule="evenodd"
                      clipRule="evenodd"
                    />
                  </svg>
                  <span className="font-medium">{job.customerName}</span>
                  {job.customerPhone && (
                    <a
                      href={`tel:${job.customerPhone}`}
                      className="text-blue-600 hover:underline"
                    >
                      {job.customerPhone}
                    </a>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 15 15"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M7.5 0.875C5.49797 0.875 3.875 2.49797 3.875 4.5C3.875 6.50203 5.49797 8.125 7.5 8.125C9.50203 8.125 11.125 6.50203 11.125 4.5C11.125 2.49797 9.50203 0.875 7.5 0.875ZM4.875 4.5C4.875 3.05025 6.05025 1.875 7.5 1.875C8.94975 1.875 10.125 3.05025 10.125 4.5C10.125 5.94975 8.94975 7.125 7.5 7.125C6.05025 7.125 4.875 5.94975 4.875 4.5Z"
                      fill="currentColor"
                      fillRule="evenodd"
                      clipRule="evenodd"
                    />
                  </svg>
                  <span>{job.address}</span>
                </div>
                <div className="flex items-center gap-2">
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 15 15"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M4.5 1C4.77614 1 5 1.22386 5 1.5V2H10V1.5C10 1.22386 10.2239 1 10.5 1C10.7761 1 11 1.22386 11 1.5V2H12.5C13.3284 2 14 2.67157 14 3.5V12.5C14 13.3284 13.3284 14 12.5 14H2.5C1.67157 14 1 13.3284 1 12.5V3.5C1 2.67157 1.67157 2 2.5 2H4V1.5C4 1.22386 4.22386 1 4.5 1Z"
                      fill="currentColor"
                      fillRule="evenodd"
                      clipRule="evenodd"
                    />
                  </svg>
                  <span>{formattedDate}</span>
                </div>
              </CardDescription>
            </div>
            <JobStatusBadge status={job.status} />
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {job.description && (
            <div>
              <h3 className="font-semibold text-sm mb-2">Описание работ</h3>
              <p className="text-sm text-gray-600">{job.description}</p>
            </div>
          )}

          <div className="flex gap-2">
            {job.status === 'new' && (
              <Button
                onClick={handleStartWork}
                disabled={updateStatus.isPending}
                className="flex-1"
              >
                {updateStatus.isPending ? 'Начинаем...' : 'Начать работу'}
              </Button>
            )}
            {job.status === 'in_progress' && (
              <Button onClick={handleCreateReport} className="flex-1">
                Создать отчёт
              </Button>
            )}
            <Button variant="outline" onClick={handleBack}>
              Назад
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Reports Card */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Отчёты</CardTitle>
          <CardDescription>
            {reports?.length
              ? `Всего отчётов: ${reports.length}`
              : 'Отчётов пока нет'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {reportsLoading ? (
            <div className="space-y-3">
              {[1, 2].map(i => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : reports && reports.length > 0 ? (
            <div className="space-y-3">
              {reports.map(report => (
                <div
                  key={report.id}
                  className="flex items-center justify-between p-3 border rounded-lg"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">
                      {format(
                        new Date(report.createdAt),
                        'd MMMM yyyy, HH:mm',
                        {
                          locale: ru,
                        }
                      )}
                    </p>
                    <p className="text-xs text-gray-500 truncate">
                      {report.description}
                    </p>
                  </div>
                  <Badge
                    variant={
                      report.syncStatus === 'synced'
                        ? 'success'
                        : report.syncStatus === 'failed'
                          ? 'destructive'
                          : 'warning'
                    }
                  >
                    {report.syncStatus === 'synced'
                      ? 'Синхронизирован'
                      : report.syncStatus === 'failed'
                        ? 'Ошибка'
                        : 'В очереди'}
                  </Badge>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <p className="text-sm">Отчётов пока нет</p>
              {job.status === 'in_progress' && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleCreateReport}
                  className="mt-4"
                >
                  Создать первый отчёт
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
