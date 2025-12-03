# Feature Components Implementation

## Overview

Successfully implemented all feature components for Jobs, Reports, and Sync functionality with full integration with custom hooks and offline-first architecture.

## ✅ Components Implemented

### Jobs Components (`components/jobs/`)

#### 1. JobStatusBadge (`JobStatusBadge.tsx`)

**Purpose:** Display job status as a colored badge.

**Features:**
- ✅ Maps job status to badge variant (new → default, in_progress → warning, completed → success)
- ✅ Russian labels: Новая, В работе, Завершена
- ✅ Type-safe with JobStatus type

**API:**
```typescript
<JobStatusBadge status={job.status} />
```

**Status Mapping:**
- `new` → Default badge (blue) - "Новая"
- `in_progress` → Warning badge (yellow) - "В работе"
- `completed` → Success badge (green) - "Завершена"

---

#### 2. JobCard (`JobCard.tsx`)

**Purpose:** Display job information as a card with actions.

**Features:**
- ✅ Shows job title, customer, address, scheduled date
- ✅ Status badge integration
- ✅ Conditional action buttons based on status:
  - New jobs: "Начать работу" button
  - In progress: "Завершить" button (navigates to report form)
  - All jobs: "Подробнее" button
- ✅ Icons for customer, address, and date
- ✅ Line-clamp for long descriptions
- ✅ Date formatting with date-fns (Russian locale)

**API:**
```typescript
<JobCard
  job={job}
  onViewDetails={(id) => router.push(`/jobs/${id}`)}
  onStartWork={(id) => updateStatus({ jobId: id, status: 'in_progress' })}
  onComplete={(id) => router.push(`/jobs/${id}/report`)}
/>
```

---

#### 3. JobList (`JobList.tsx`)

**Purpose:** Display list of jobs with loading, error, and empty states.

**Features:**
- ✅ Integration with `useJobs` hook
- ✅ Integration with `useUpdateJobStatus` hook
- ✅ Filter support (all, new, in_progress, completed)
- ✅ Loading state with Skeleton components
- ✅ Error state with error message
- ✅ Empty state with icon and message
- ✅ Auto-navigation to report form on complete
- ✅ Toast notifications for status changes

**API:**
```typescript
<JobList
  filter="in_progress"  // Optional: 'all' | 'new' | 'in_progress' | 'completed'
  onJobClick={(id) => router.push(`/jobs/${id}`)}  // Optional custom handler
/>
```

**States:**
- **Loading:** Displays 3 skeleton cards
- **Error:** Shows error message with retry option
- **Empty:** Displays icon and empty message
- **Success:** Shows list of JobCard components

---

#### 4. JobDetails (`JobDetails.tsx`)

**Purpose:** Display detailed job information with reports.

**Features:**
- ✅ Integration with `useJob` and `useReportsByJob` hooks
- ✅ Full job information display
- ✅ Customer contact (clickable phone number)
- ✅ Status badge
- ✅ Action buttons based on status
- ✅ Reports list with sync status badges
- ✅ Empty reports state
- ✅ Loading and error states
- ✅ Back navigation

**API:**
```typescript
<JobDetails jobId={jobId} />
```

**Displayed Information:**
- Job title, description
- Customer name, phone (with tel: link)
- Address
- Scheduled date and time
- Current status
- List of reports with sync status
- Action buttons (Start work / Create report / Back)

---

### Reports Components (`components/reports/`)

#### 5. MaterialsSelector (`MaterialsSelector.tsx`)

**Purpose:** Select and manage materials used in a report.

**Features:**
- ✅ Integration with `useMaterials` hook
- ✅ Material selection dropdown
- ✅ Quantity input with validation
- ✅ Add/remove materials
- ✅ Update quantity for selected materials
- ✅ Shows material name and unit
- ✅ Prevents duplicate materials (updates quantity instead)
- ✅ Loading state with skeleton
- ✅ Disabled state support

**API:**
```typescript
const [materials, setMaterials] = useState<SelectedMaterial[]>([]);

<MaterialsSelector
  value={materials}
  onChange={setMaterials}
  disabled={isSubmitting}
/>

// SelectedMaterial type:
// { materialId: string; quantity: number }
```

**Features Details:**
- Material dropdown filters out already selected materials
- Quantity input supports decimal numbers (step 0.01)
- Each selected material shows name, unit, editable quantity, and remove button
- Summary shows count of selected materials

---

#### 6. PhotoUploader (`PhotoUploader.tsx`)

**Purpose:** Upload and manage photos for reports.

**Features:**
- ✅ Multiple photo upload
- ✅ Image preview in grid (2 columns)
- ✅ Convert files to base64 strings
- ✅ Remove photos
- ✅ Max photos limit (default: 10)
- ✅ Loading state during file processing
- ✅ Next.js Image optimization
- ✅ Disabled state support

**API:**
```typescript
const [photos, setPhotos] = useState<string[]>([]);

<PhotoUploader
  value={photos}
  onChange={setPhotos}
  disabled={isSubmitting}
  maxPhotos={10}  // Optional, default: 10
/>
```

**Features Details:**
- Hidden file input (triggered by button click)
- Shows processing spinner during file conversion
- Button label shows current count (e.g., "Добавить ещё (3/10)")
- Grid layout for photo previews
- Remove button on each photo (top-right corner)
- Disabled state when max photos reached

---

#### 7. ReportForm (`ReportForm.tsx`)

**Purpose:** Create new reports with materials and photos.

**Features:**
- ✅ Integration with `useCreateReport` hook
- ✅ Integration with `useJob` hook
- ✅ Job information display
- ✅ Description textarea (required)
- ✅ MaterialsSelector integration
- ✅ PhotoUploader integration
- ✅ Form validation
- ✅ Loading state during submission
- ✅ Success/error toast notifications
- ✅ Auto-navigation after success
- ✅ Cancel button with navigation back

**API:**
```typescript
<ReportForm jobId={jobId} />
```

**Form Sections:**
1. **Job Info Card:** Shows job title and customer name
2. **Description Card:** Textarea for work description (required)
3. **Materials Card:** MaterialsSelector component
4. **Photos Card:** PhotoUploader component
5. **Actions Card:** Submit and Cancel buttons

**Validation:**
- Description is required
- Materials are optional
- Photos are optional
- Submit button disabled if description is empty

**Flow:**
1. User fills form
2. On submit: Creates report via `useCreateReport`
3. On success: Shows toast and navigates to job details
4. On error: Shows error toast (handled by hook)

---

### Sync Components (`components/sync/`)

#### 8. OnlineIndicator (`OnlineIndicator.tsx`)

**Purpose:** Display current online/offline status.

**Features:**
- ✅ Integration with `useOnlineStatus` hook
- ✅ Animated pulse dot
- ✅ Color-coded badge (green = online, red = offline)
- ✅ Optional label
- ✅ Compact mode support

**API:**
```typescript
<OnlineIndicator showLabel={true} />  // Default: shows label
<OnlineIndicator showLabel={false} /> // Compact: only dot
```

**Visual:**
- Success badge (green) with pulsing green dot when online
- Destructive badge (red) with pulsing red dot when offline
- Label: "Онлайн" or "Офлайн"

---

#### 9. SyncStatusWidget (`SyncStatusWidget.tsx`)

**Purpose:** Display sync status and trigger manual sync.

**Features:**
- ✅ Integration with `useSync`, `useSyncStatus`, `useOnlineStatus` hooks
- ✅ Shows current sync state (syncing, pending, all synced)
- ✅ Pending count display
- ✅ Last sync timestamp
- ✅ Manual sync button
- ✅ Compact and full modes
- ✅ Online/offline awareness
- ✅ Loading indicators

**API:**
```typescript
// Full widget
<SyncStatusWidget />

// Compact mode (for header/toolbar)
<SyncStatusWidget compact={true} showDetails={false} />
```

**States:**
- **Syncing:** Shows spinner and "Синхронизация..." text
- **Pending:** Shows count of pending reports with yellow icon
- **All Synced:** Shows green checkmark and "Всё синхронизировано"

**Compact Mode:**
Displays:
- OnlineIndicator (no label)
- Pending count badge (if > 0)
- Sync button (icon only)

**Full Mode:**
Displays:
- Header with title and OnlineIndicator
- Status details with icon and message
- Last sync time
- Sync button (full width, with label)
- Waiting message when offline

---

#### 10. SyncQueue (`SyncQueue.tsx`)

**Purpose:** Display sync queue with pending and failed reports.

**Features:**
- ✅ Integration with `usePendingReports` and `useRetryFailedReports` hooks
- ✅ Shows all pending and failed reports
- ✅ Summary badges (pending count, failed count)
- ✅ Report details (date, description, materials count, photos count)
- ✅ Retry count for failed reports
- ✅ Retry all failed reports button
- ✅ Empty state
- ✅ Loading state with skeleton

**API:**
```typescript
<SyncQueue />
```

**Report Card Display:**
- Date and time of report creation
- Description (truncated)
- Material count icon
- Photos count icon
- Retry count for failed reports
- Status badge (pending or failed)

**Actions:**
- "Повторить всё" button in header (if there are failed reports)
- Retries all failed reports at once

**Empty State:**
Shows green checkmark icon and "Очередь синхронизации пуста" message.

---

## 📁 File Structure

```
src/components/
├── jobs/
│   ├── JobStatusBadge.tsx    # Status badge with color mapping
│   ├── JobCard.tsx            # Job card with actions
│   ├── JobList.tsx            # Jobs list with filtering
│   └── JobDetails.tsx         # Detailed job view with reports
├── reports/
│   ├── MaterialsSelector.tsx  # Material selection and quantity
│   ├── PhotoUploader.tsx      # Photo upload and preview
│   └── ReportForm.tsx         # Complete report creation form
└── sync/
    ├── OnlineIndicator.tsx    # Online/offline status indicator
    ├── SyncStatusWidget.tsx   # Sync status and manual trigger
    └── SyncQueue.tsx          # Sync queue with retry
```

## 🎯 Integration with Hooks

All components are fully integrated with custom hooks:

### Jobs Components:
- `useJobs(masterId)` - Load all jobs
- `useJob(jobId)` - Load single job
- `useUpdateJobStatus()` - Update job status
- `useReportsByJob(jobId)` - Load job reports

### Reports Components:
- `useMaterials()` - Load materials catalog
- `useCreateReport()` - Create report with optimistic updates

### Sync Components:
- `useOnlineStatus()` - Monitor network connectivity
- `useSync()` - Manual sync trigger
- `useSyncStatus()` - Get sync state
- `usePendingReports()` - Load pending/failed reports
- `useRetryFailedReports()` - Retry all failed reports

## 💡 Usage Examples

### Example 1: Jobs Page
```typescript
import { JobList } from '@/components/jobs/JobList';

export default function JobsPage() {
  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Мои заявки</h1>
      <JobList filter="all" />
    </div>
  );
}
```

### Example 2: Job Details Page
```typescript
import { JobDetails } from '@/components/jobs/JobDetails';

export default function JobPage({ params }: { params: { id: string } }) {
  return (
    <div className="container mx-auto p-4">
      <JobDetails jobId={params.id} />
    </div>
  );
}
```

### Example 3: Report Creation Page
```typescript
import { ReportForm } from '@/components/reports/ReportForm';

export default function CreateReportPage({ params }: { params: { id: string } }) {
  return (
    <div className="container mx-auto p-4">
      <ReportForm jobId={params.id} />
    </div>
  );
}
```

### Example 4: Sync Dashboard
```typescript
import { SyncStatusWidget } from '@/components/sync/SyncStatusWidget';
import { SyncQueue } from '@/components/sync/SyncQueue';

export default function SyncPage() {
  return (
    <div className="container mx-auto p-4 space-y-4">
      <SyncStatusWidget />
      <SyncQueue />
    </div>
  );
}
```

### Example 5: App Header with Sync Status
```typescript
import { OnlineIndicator } from '@/components/sync/OnlineIndicator';
import { SyncStatusWidget } from '@/components/sync/SyncStatusWidget';

export function AppHeader() {
  return (
    <header className="flex items-center justify-between p-4 border-b">
      <h1>On-Site Worker</h1>
      <div className="flex items-center gap-4">
        <SyncStatusWidget compact={true} />
        <OnlineIndicator showLabel={false} />
      </div>
    </header>
  );
}
```

## 🎨 Design Patterns

### 1. Loading States
All data-fetching components show skeleton loading states:
```typescript
if (isLoading) {
  return <Skeleton className="h-20 w-full" />;
}
```

### 2. Error Handling
Error states display user-friendly messages:
```typescript
if (error) {
  return (
    <Card>
      <CardContent className="p-6 text-center text-red-600">
        <p className="font-semibold">Ошибка загрузки</p>
        <p className="text-sm">{error.message}</p>
      </CardContent>
    </Card>
  );
}
```

### 3. Empty States
Empty states show helpful icons and messages:
```typescript
if (!data || data.length === 0) {
  return (
    <Card>
      <CardContent className="p-8 text-center text-gray-500">
        <Icon className="mx-auto mb-4 opacity-50" />
        <p className="font-medium">Нет данных</p>
        <p className="text-sm">Создайте первый элемент</p>
      </CardContent>
    </Card>
  );
}
```

### 4. Optimistic Updates
Status changes update UI immediately:
```typescript
const updateStatus = useUpdateJobStatus();

const handleStart = async () => {
  try {
    await updateStatus.mutateAsync({ jobId, status: 'in_progress' });
    addToast('success', 'Работа начата');
  } catch (error) {
    addToast('error', 'Не удалось начать работу');
  }
};
```

### 5. Conditional Rendering
Components adapt based on state:
```typescript
{job.status === 'new' && (
  <Button onClick={handleStartWork}>Начать работу</Button>
)}
{job.status === 'in_progress' && (
  <Button onClick={handleComplete}>Завершить</Button>
)}
```

## 🔧 Key Features

### Offline-First
- All components work offline
- Data loaded from IndexedDB via hooks
- Sync status clearly indicated
- Pending operations visible in sync queue

### Real-Time Updates
- TanStack Query auto-updates data
- Optimistic updates for instant feedback
- Query invalidation after mutations
- Auto-sync on reconnect

### User Feedback
- Toast notifications for all actions
- Loading indicators during operations
- Error messages with retry options
- Status badges for visual feedback

### Accessibility
- Keyboard navigation support
- Focus states on all interactive elements
- Semantic HTML structure
- ARIA labels where needed

### Performance
- Skeleton loaders for perceived speed
- Image optimization with Next.js
- Efficient re-renders with React hooks
- Conditional fetching (enabled only when needed)

## 📊 Component Dependencies

```
JobList
  ├─→ useJobs (data fetching)
  ├─→ useUpdateJobStatus (mutations)
  ├─→ useAuthStore (master ID)
  ├─→ useUIStore (toasts)
  ├─→ JobCard
  │    └─→ JobStatusBadge
  └─→ Skeleton, Card (UI components)

JobDetails
  ├─→ useJob (job data)
  ├─→ useReportsByJob (reports data)
  ├─→ useUpdateJobStatus (mutations)
  ├─→ useUIStore (toasts)
  ├─→ JobStatusBadge
  └─→ Card, Button, Badge, Skeleton (UI components)

ReportForm
  ├─→ useCreateReport (mutations)
  ├─→ useJob (job data)
  ├─→ useAuthStore (master ID)
  ├─→ useUIStore (toasts)
  ├─→ MaterialsSelector
  │    └─→ useMaterials (materials catalog)
  ├─→ PhotoUploader
  └─→ Card, Button, Input (UI components)

SyncStatusWidget
  ├─→ useSync (manual sync)
  ├─→ useSyncStatus (sync state)
  ├─→ useOnlineStatus (network state)
  ├─→ OnlineIndicator
  └─→ Card, Button, Badge (UI components)

SyncQueue
  ├─→ usePendingReports (pending reports)
  ├─→ useRetryFailedReports (retry failed)
  ├─→ useAuthStore (master ID)
  └─→ Card, Button, Badge, Skeleton (UI components)
```

## ✅ Status

**Implementation Status:** ✅ Complete
**TypeScript Check:** ✅ Passing
**Components Count:** 10 feature components
**Hook Integration:** ✅ Complete
**Offline Support:** ✅ Complete
**Documentation:** ✅ Complete
**Ready for Use:** ✅ Yes

## 🚀 Next Steps

Feature components are ready for:
1. Page implementation (Jobs page, Job details, Report form, Sync dashboard)
2. Layout integration (App header, navigation)
3. Authentication flow integration
4. PWA features (install prompt, offline banner)
5. Testing (unit tests, integration tests, E2E tests)

## 📚 Related Documentation

- `UI_COMPONENTS.md` - Base UI components documentation
- `HOOKS_IMPLEMENTATION.md` - Custom hooks documentation
- `QUICK_START_HOOKS.md` - Quick start guide for hooks
- `src/hooks/README.md` - Detailed hooks API reference
