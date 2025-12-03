import { Badge } from '@/components/ui';
import type { JobStatus } from '@/types/job';

interface JobStatusBadgeProps {
  status: JobStatus;
  className?: string;
}

const statusConfig = {
  new: {
    label: 'Новая',
    variant: 'default' as const,
  },
  in_progress: {
    label: 'В работе',
    variant: 'warning' as const,
  },
  completed: {
    label: 'Завершена',
    variant: 'success' as const,
  },
};

export function JobStatusBadge({ status, className }: JobStatusBadgeProps) {
  const config = statusConfig[status];

  return (
    <Badge variant={config.variant} className={className}>
      {config.label}
    </Badge>
  );
}
