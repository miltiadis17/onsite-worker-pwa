'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@/store/authStore'
import { mastersApi } from '@/lib/api'
import type { Master } from '@/types/master'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Button,
  Skeleton,
} from '@/components/ui'

export default function SelectTechnicianPage() {
  const router = useRouter()
  const { setMaster, currentMaster } = useAuthStore()
  const [masters, setMasters] = useState<Master[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Redirect if already authenticated
  useEffect(() => {
    if (currentMaster) {
      router.replace('/jobs')
    }
  }, [currentMaster, router])

  // Fetch masters list
  useEffect(() => {
    const fetchMasters = async () => {
      try {
        setIsLoading(true)
        const response = await mastersApi.getAll()
        setMasters(response.data)
        setError(null)
      } catch (err) {
        console.error('Failed to fetch masters:', err)
        setError('Не удалось загрузить список техников')
      } finally {
        setIsLoading(false)
      }
    }

    fetchMasters()
  }, [])

  const handleSelectMaster = (master: Master) => {
    // Set master in store (this also sets cookies via authStore)
    setMaster(master)
    router.push('/jobs')
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-blue-600 text-white">
            <svg
              width="32"
              height="32"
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
              <path
                d="M1.5 13.5C1.5 10.4624 2.96243 8 6 8H9C12.0376 8 14.5 10.4624 14.5 13.5C14.5 13.7761 14.2761 14 14 14C13.7239 14 13.5 13.7761 13.5 13.5C13.5 11.0147 11.4853 9 9 9H6C3.51472 9 1.5 11.0147 1.5 13.5C1.5 13.7761 1.27614 14 1 14C0.723858 14 0.5 13.7761 0.5 13.5Z"
                fill="currentColor"
                fillRule="evenodd"
                clipRule="evenodd"
              />
            </svg>
          </div>
          <CardTitle className="text-2xl">Выберите техника</CardTitle>
          <p className="text-sm text-gray-500 mt-2">
            Выберите вашу учетную запись для продолжения
          </p>
        </CardHeader>

        <CardContent className="space-y-3">
          {isLoading ? (
            // Loading state
            <>
              {[1, 2, 3].map(i => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </>
          ) : error ? (
            // Error state
            <div className="text-center py-8">
              <p className="text-red-600 mb-4">{error}</p>
              <Button
                variant="outline"
                onClick={() => window.location.reload()}
              >
                Повторить попытку
              </Button>
            </div>
          ) : masters.length === 0 ? (
            // Empty state
            <div className="text-center py-8">
              <p className="text-gray-500">Нет доступных техников</p>
            </div>
          ) : (
            // Masters list
            <>
              {masters.map(master => (
                <Button
                  key={master.id}
                  variant="outline"
                  onClick={() => handleSelectMaster(master)}
                  className="w-full h-auto p-4 justify-start text-left hover:bg-blue-50 hover:border-blue-600 transition-colors"
                >
                  <div className="flex items-center gap-3 w-full">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 text-gray-600 flex-shrink-0">
                      <svg
                        width="20"
                        height="20"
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
                        <path
                          d="M1.5 13.5C1.5 10.4624 2.96243 8 6 8H9C12.0376 8 14.5 10.4624 14.5 13.5C14.5 13.7761 14.2761 14 14 14C13.7239 14 13.5 13.7761 13.5 13.5C13.5 11.0147 11.4853 9 9 9H6C3.51472 9 1.5 11.0147 1.5 13.5C1.5 13.7761 1.27614 14 1 14C0.723858 14 0.5 13.7761 0.5 13.5Z"
                          fill="currentColor"
                          fillRule="evenodd"
                          clipRule="evenodd"
                        />
                      </svg>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900">{master.name}</p>
                      <p className="text-sm text-gray-500">ID: {master.id}</p>
                    </div>
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 15 15"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      className="flex-shrink-0 text-gray-400"
                    >
                      <path
                        d="M6.1584 3.13508C6.35985 2.94621 6.67627 2.95642 6.86514 3.15788L10.6151 7.15788C10.7954 7.3502 10.7954 7.64949 10.6151 7.84182L6.86514 11.8418C6.67627 12.0433 6.35985 12.0535 6.1584 11.8646C5.95694 11.6757 5.94673 11.3593 6.1356 11.1579L9.565 7.49985L6.1356 3.84182C5.94673 3.64036 5.95694 3.32394 6.1584 3.13508Z"
                        fill="currentColor"
                        fillRule="evenodd"
                        clipRule="evenodd"
                      />
                    </svg>
                  </div>
                </Button>
              ))}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
