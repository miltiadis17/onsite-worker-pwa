'use client';

import { useAuthStore } from '@/store/authStore';
import { SyncStatusWidget } from '@/components/sync/SyncStatusWidget';
import { OnlineIndicator } from '@/components/sync/OnlineIndicator';
import { Button } from '@/components/ui';

interface AppHeaderProps {
  showSync?: boolean;
  showOnline?: boolean;
}

export function AppHeader({ showSync = true, showOnline = true }: AppHeaderProps) {
  const currentMaster = useAuthStore((state) => state.currentMaster);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-gray-200 bg-white">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        {/* Logo and Title */}
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600 text-white">
            <svg
              width="24"
              height="24"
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
          <div>
            <h1 className="text-lg font-bold text-gray-900">On-Site Worker</h1>
            {currentMaster && (
              <p className="text-xs text-gray-500">{currentMaster.name}</p>
            )}
          </div>
        </div>

        {/* Right Side - Status Indicators */}
        <div className="flex items-center gap-3">
          {showOnline && <OnlineIndicator showLabel={false} />}
          {showSync && <SyncStatusWidget compact={true} showDetails={false} />}
        </div>
      </div>
    </header>
  );
}
