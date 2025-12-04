'use client'

import { ReportForm } from '@/components/reports/ReportForm'

interface ReportPageProps {
  params: {
    id: string
  }
}

export default function ReportPage({ params }: ReportPageProps) {
  return (
    <div className="container mx-auto p-4 max-w-4xl">
      <ReportForm jobId={params.id} />
    </div>
  )
}
