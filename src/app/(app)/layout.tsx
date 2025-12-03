'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@/store/authStore'
import { AppLayout } from '@/components/layout'
import { hasAuthCookie, setAuthCookies } from '@/lib/utils/cookies'

export default function AuthenticatedLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const router = useRouter()
  const currentMaster = useAuthStore(state => state.currentMaster)

  useEffect(() => {
    // Redirect to select technician if not authenticated
    if (!currentMaster) {
      router.replace('/select-technician')
    } else if (!hasAuthCookie()) {
      // Cookie missing but we have master in localStorage - sync it
      setAuthCookies(currentMaster.id, currentMaster.name)
    }
  }, [currentMaster, router])

  // Don't render children until authenticated
  if (!currentMaster) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="flex items-center gap-2 text-blue-600">
          <svg
            className="animate-spin h-5 w-5"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
          <span className="text-sm">Загрузка...</span>
        </div>
      </div>
    )
  }

  return <AppLayout>{children}</AppLayout>
}
