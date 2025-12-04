'use client'

import { usePendingReports } from '@/hooks/useReports'
import { useRetryFailedReports } from '@/hooks/useSync'
import { useAuthStore } from '@/store/authStore'
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Button,
  Badge,
  Skeleton,
} from '@/components/ui'
import { format } from 'date-fns'
import { ru } from 'date-fns/locale'

export function SyncQueue() {
  const masterId = useAuthStore(state => state.currentMaster?.id)
  const { data: pendingReports, isLoading } = usePendingReports()
  const retryFailed = useRetryFailedReports()

  const handleRetryAll = () => {
    retryFailed.mutate()
  }

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-1/2 mb-2" />
          <Skeleton className="h-4 w-1/3" />
        </CardHeader>
        <CardContent className="space-y-3">
          {[1, 2].map(i => (
            <Skeleton key={i} className="h-20 w-full" />
          ))}
        </CardContent>
      </Card>
    )
  }

  const failedReports =
    pendingReports?.filter(r => r.syncStatus === 'failed') || []
  const pendingCount =
    pendingReports?.filter(r => r.syncStatus === 'pending').length || 0

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Очередь синхронизации</CardTitle>
            <CardDescription>
              {pendingReports?.length
                ? `Всего элементов: ${pendingReports.length}`
                : 'Очередь пуста'}
            </CardDescription>
          </div>
          {failedReports.length > 0 && (
            <Button
              size="sm"
              variant="outline"
              onClick={handleRetryAll}
              disabled={retryFailed.isPending}
            >
              Повторить всё
            </Button>
          )}
        </div>
      </CardHeader>

      <CardContent>
        {!pendingReports || pendingReports.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <svg
              width="48"
              height="48"
              viewBox="0 0 15 15"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="mx-auto mb-4 opacity-50"
            >
              <path
                d="M7.49991 0.877045C3.84222 0.877045 0.877075 3.84219 0.877075 7.49988C0.877075 11.1575 3.84222 14.1227 7.49991 14.1227C11.1576 14.1227 14.1227 11.1575 14.1227 7.49988C14.1227 3.84219 11.1576 0.877045 7.49991 0.877045ZM11.4916 6.05023L7.49991 10.5L3.50819 6.05023L4.40534 5.19977L7.49991 8.5L10.5945 5.19977L11.4916 6.05023Z"
                fill="currentColor"
                fillRule="evenodd"
                clipRule="evenodd"
              />
            </svg>
            <p className="font-medium">Очередь синхронизации пуста</p>
            <p className="text-sm mt-1">Все отчёты успешно синхронизированы</p>
          </div>
        ) : (
          <div className="space-y-3">
            {/* Summary */}
            <div className="flex gap-2">
              {pendingCount > 0 && (
                <Badge variant="warning">Ожидают: {pendingCount}</Badge>
              )}
              {failedReports.length > 0 && (
                <Badge variant="destructive">
                  Ошибок: {failedReports.length}
                </Badge>
              )}
            </div>

            {/* Reports List */}
            <div className="space-y-2">
              {pendingReports.map(report => (
                <Card key={report.id}>
                  <CardContent className="p-4">
                    <div className="space-y-2">
                      {/* Header */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">
                            Отчёт от{' '}
                            {format(
                              new Date(report.createdAt),
                              'd MMM, HH:mm',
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
                            report.syncStatus === 'failed'
                              ? 'destructive'
                              : 'warning'
                          }
                        >
                          {report.syncStatus === 'failed'
                            ? 'Ошибка'
                            : 'В очереди'}
                        </Badge>
                      </div>

                      {/* Details */}
                      <div className="flex items-center gap-4 text-xs text-gray-500">
                        {report.materialsUsed.length > 0 && (
                          <div className="flex items-center gap-1">
                            <svg
                              width="12"
                              height="12"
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
                            <span>
                              {report.materialsUsed.length} материалов
                            </span>
                          </div>
                        )}
                        {report.photos.length > 0 && (
                          <div className="flex items-center gap-1">
                            <svg
                              width="12"
                              height="12"
                              viewBox="0 0 15 15"
                              fill="none"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <path
                                d="M2.5 1H12.5C13.3284 1 14 1.67157 14 2.5V12.5C14 13.3284 13.3284 14 12.5 14H2.5C1.67157 14 1 13.3284 1 12.5V2.5C1 1.67157 1.67157 1 2.5 1Z"
                                fill="currentColor"
                                fillRule="evenodd"
                                clipRule="evenodd"
                              />
                            </svg>
                            <span>{report.photos.length} фото</span>
                          </div>
                        )}
                        {report.syncStatus === 'failed' &&
                          report.retryCount > 0 && (
                            <div className="flex items-center gap-1 text-red-600">
                              <span>Попыток: {report.retryCount}</span>
                            </div>
                          )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
