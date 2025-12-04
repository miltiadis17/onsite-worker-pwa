'use client'

import { JobDetails } from '@/components/jobs/JobDetails'

interface JobDetailPageProps {
  params: {
    id: string
  }
}

export default function JobDetailPage({ params }: JobDetailPageProps) {
  return (
    <div className="container mx-auto p-4 max-w-4xl">
      <JobDetails jobId={params.id} />
    </div>
  )
}
