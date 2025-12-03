'use client';

import { useOnlineStatus } from '@/hooks/useOnlineStatus';
import { Badge } from '@/components/ui';

interface OnlineIndicatorProps {
  showLabel?: boolean;
  className?: string;
}

export function OnlineIndicator({ showLabel = true, className }: OnlineIndicatorProps) {
  const isOnline = useOnlineStatus();

  return (
    <Badge
      variant={isOnline ? 'success' : 'destructive'}
      className={className}
    >
      <div className="flex items-center gap-1.5">
        <div
          className={`w-2 h-2 rounded-full ${
            isOnline ? 'bg-green-300' : 'bg-red-300'
          } animate-pulse`}
        />
        {showLabel && <span>{isOnline ? 'Онлайн' : 'Офлайн'}</span>}
      </div>
    </Badge>
  );
}
