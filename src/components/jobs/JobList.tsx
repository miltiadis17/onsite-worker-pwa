'use client';

import { useJobs, useUpdateJobStatus } from '@/hooks/useJobs';
import { useAuthStore } from '@/store/authStore';
import { useUIStore } from '@/store/uiStore';
import { JobCard } from './JobCard';
import { Card, CardContent, Skeleton } from '@/components/ui';
import { useRouter } from 'next/navigation';

interface JobListProps {
  filter?: 'all' | 'new' | 'in_progress' | 'completed';
  onJobClick?: (jobId: string) => void;
}

export function JobList({ filter = 'all', onJobClick }: JobListProps) {
  const router = useRouter();
  const masterId = useAuthStore((state) => state.currentMaster?.id) || null;
  const addToast = useUIStore((state) => state.addToast);

  const { data: jobs, isLoading, error } = useJobs(masterId);
  const updateStatus = useUpdateJobStatus();

  const filteredJobs = jobs?.filter((job) => {
    if (filter === 'all') return true;
    return job.status === filter;
  });

  const handleViewDetails = (jobId: string) => {
    if (onJobClick) {
      onJobClick(jobId);
    } else {
      router.push(`/jobs/${jobId}`);
    }
  };

  const handleStartWork = async (jobId: string) => {
    try {
      await updateStatus.mutateAsync({
        jobId,
        status: 'in_progress',
      });
      addToast('success', 'Работа начата');
    } catch (error) {
      addToast('error', 'Не удалось начать работу');
    }
  };

  const handleComplete = (jobId: string) => {
    // Navigate to report form
    router.push(`/jobs/${jobId}/report`);
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <Card key={i}>
            <CardContent className="p-6">
              <div className="space-y-3">
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-4 w-2/3" />
                <div className="flex gap-2 mt-4">
                  <Skeleton className="h-9 flex-1" />
                  <Skeleton className="h-9 flex-1" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center text-red-600">
            <p className="font-semibold">Ошибка загрузки заявок</p>
            <p className="text-sm mt-1">{error.message}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Empty state
  if (!filteredJobs || filteredJobs.length === 0) {
    return (
      <Card>
        <CardContent className="p-8">
          <div className="text-center text-gray-500">
            <svg
              width="48"
              height="48"
              viewBox="0 0 15 15"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="mx-auto mb-4 opacity-50"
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
            <p className="font-medium">Нет заявок</p>
            <p className="text-sm mt-1">
              {filter === 'all'
                ? 'У вас пока нет заявок'
                : `Нет заявок со статусом "${filter}"`}
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Jobs list
  return (
    <div className="space-y-4">
      {filteredJobs.map((job) => (
        <JobCard
          key={job.id}
          job={job}
          onViewDetails={handleViewDetails}
          onStartWork={handleStartWork}
          onComplete={handleComplete}
        />
      ))}
    </div>
  );
}
