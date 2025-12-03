# Implementation Details - On-Site Worker PWA

## Overview

This document describes the implementation of the remaining pages and authentication infrastructure for the On-Site Worker PWA.

## Implemented Components

### 1. Job Details Page (`/jobs/[id]`)

**Location**: `src/app/(app)/jobs/[id]/page.tsx`

**Description**: Displays detailed information about a specific job, including customer details, scheduled time, job description, and associated reports.

**Features**:
- View complete job information with status badge
- Start work on new jobs (changes status to "in_progress")
- Create reports for jobs in progress
- View list of all reports for the job with sync status
- Navigate back to jobs list

**Key Components Used**:
- `JobDetails` component (src/components/jobs/JobDetails.tsx)
- Uses `useJob` and `useReportsByJob` hooks for data fetching
- Integrates with Zustand store for state management

---

### 2. Report Form Page (`/jobs/[id]/report`)

**Location**: `src/app/(app)/jobs/[id]/report/page.tsx`

**Description**: Form for creating a new report for a completed or in-progress job.

**Features**:
- Rich text description of work performed
- Materials selector with quantities
- Photo uploader for work documentation
- Form validation
- Optimistic updates with offline support
- Automatic sync when online

**Key Components Used**:
- `ReportForm` component (src/components/reports/ReportForm.tsx)
- `MaterialsSelector` for selecting used materials
- `PhotoUploader` for uploading work photos
- Uses `useCreateReport` mutation hook

**Data Flow**:
1. User fills in report details
2. Report saved to IndexedDB immediately (offline-first)
3. Added to sync queue with status "pending"
4. Auto-synced to server when online
5. Redirects to job details page on success

---

### 3. Sync Status Page (`/sync`)

**Location**: `src/app/(app)/sync/page.tsx`

**Description**: Dedicated page for monitoring and managing data synchronization.

**Features**:
- Real-time sync status display
- Online/offline indicator
- Pending items count
- Last sync timestamp
- Sync queue with detailed item information
- Manual sync trigger
- Retry failed sync operations

**Key Components Used**:
- `SyncStatusWidget` - Shows current sync status and controls
- `SyncQueue` - Lists all pending and failed sync items
- Uses `useSync` and `useSyncStatus` hooks

**Sync Queue Display**:
- Shows all reports pending synchronization
- Displays report details (date, description, materials, photos)
- Badge indicators for sync status (pending/failed/synced)
- Retry count for failed items
- Bulk retry option for failed items

---

### 4. Authentication Middleware

**Location**: `middleware.ts` (project root)

**Description**: Next.js middleware for protecting authenticated routes and managing navigation flow.

**Authentication Flow**:

```
┌─────────────────┐
│   User Request  │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│   Middleware    │
│  Checks Cookie  │
└────────┬────────┘
         │
    ┌────┴────┐
    │         │
    ▼         ▼
Authenticated  Not Authenticated
    │         │
    ▼         ▼
/jobs, etc  /select-technician
```

**Protected Routes**:
- `/jobs` - Job listing
- `/jobs/[id]` - Job details
- `/jobs/[id]/report` - Create report
- `/sync` - Sync status

**Public Routes**:
- `/select-technician` - Technician selection
- `/_next/*` - Next.js internal resources
- Static assets (images, manifest, service worker)

**Cookie-Based Authentication**:
The middleware uses HTTP cookies for authentication checks since localStorage is not available in the edge runtime.

**Cookies Set**:
- `master-id`: Current technician/master ID
- `master-name`: Current technician name (URL encoded)

**Cookie Management**:
- Set on technician selection (src/app/(auth)/select-technician/page.tsx)
- Synced with localStorage via authStore
- Cleared on logout
- 30-day expiration

---

## Authentication Architecture

### Cookie Utilities

**Location**: `src/lib/utils/cookies.ts`

Centralized functions for managing authentication cookies:

```typescript
// Set auth cookies
setAuthCookies(masterId: string, masterName: string): void

// Clear auth cookies
clearAuthCookies(): void

// Check if auth cookie exists
hasAuthCookie(): boolean

// Get master ID from cookie
getMasterIdFromCookie(): string | null
```

### Auth Store Integration

**Location**: `src/store/authStore.ts`

The Zustand auth store has been enhanced to automatically sync cookies:

- `setMaster()` - Sets master in localStorage AND cookies
- `clearMaster()` - Clears both localStorage AND cookies
- Ensures consistency between client state and middleware checks

### Sync Mechanism

The app maintains auth state in two places:

1. **localStorage** (via Zustand persist)
   - Used for client-side auth checks
   - Persists across sessions
   - Accessed by React components

2. **HTTP Cookies**
   - Used for middleware auth checks
   - Required for server-side routing
   - Set/cleared in sync with localStorage

**Sync Points**:
- On technician selection (select-technician page)
- On app layout mount (app/(app)/layout.tsx)
- On logout (clearMaster in authStore)

---

## Data Flow Diagrams

### Job Detail Flow

```
User → /jobs/[id] → JobDetails Component
                     │
                     ├─→ useJob(id) → Fetch job from IndexedDB/API
                     │
                     └─→ useReportsByJob(id) → Fetch reports for job
                           │
                           └─→ Display reports with sync status
```

### Report Creation Flow

```
User → /jobs/[id]/report → ReportForm
         │
         ├─→ Fill description
         ├─→ Select materials
         ├─→ Upload photos
         │
         └─→ Submit → useCreateReport mutation
                       │
                       ├─→ Save to IndexedDB
                       ├─→ Add to sync queue
                       ├─→ Update job status (optimistic)
                       │
                       └─→ Auto-sync when online
```

### Sync Flow

```
Background Sync Process:

1. Offline Changes → IndexedDB
2. Mark as "pending" in sync queue
3. Listen for online event
4. Trigger sync process
5. Upload to server
6. Update status to "synced"
7. Update UI

Manual Sync (from /sync page):

1. User clicks "Sync Now"
2. Trigger sync for all pending items
3. Show progress
4. Handle failures → mark as "failed"
5. Allow retry
```

---

## Error Handling

### Job Details Page
- Shows skeleton loading state
- Error card with retry option
- Graceful handling of missing jobs

### Report Form
- Form validation (required description)
- Disabled state during submission
- Toast notifications for success/errors
- Automatic retry on network failure

### Sync Page
- Displays failed sync items
- Retry count for failed items
- Bulk retry option
- Clear error messages

---

## Offline-First Architecture

All pages implement offline-first principles:

1. **Read Operations**: Cache-first strategy
   - Check IndexedDB first
   - Fallback to API if online and not found
   - Update cache with fresh data

2. **Write Operations**: Optimistic updates
   - Save to IndexedDB immediately
   - Update UI instantly
   - Queue for background sync
   - Retry with exponential backoff

3. **Sync Queue**: Reliable delivery
   - Persistent queue in IndexedDB
   - Automatic sync when online
   - Manual sync trigger
   - Failed item retry

---

## Testing Checklist

### Job Details Page
- [ ] Load job details successfully
- [ ] Display job information correctly
- [ ] Show related reports
- [ ] "Start Work" button updates status
- [ ] "Create Report" navigation works
- [ ] Back navigation works
- [ ] Loading states display
- [ ] Error states handle gracefully
- [ ] Works offline with cached data

### Report Form
- [ ] Load job info for context
- [ ] Form validation works
- [ ] Materials selector functions
- [ ] Photo uploader works
- [ ] Submit creates report
- [ ] Redirects after success
- [ ] Optimistic updates work
- [ ] Syncs when online
- [ ] Works offline completely

### Sync Page
- [ ] Displays sync status
- [ ] Shows pending count
- [ ] Lists pending items
- [ ] Manual sync trigger works
- [ ] Retry failed items
- [ ] Updates in real-time
- [ ] Online/offline indicator
- [ ] Empty state displays

### Middleware
- [ ] Protects authenticated routes
- [ ] Redirects unauthenticated users
- [ ] Allows public routes
- [ ] Redirects authenticated users from auth pages
- [ ] Cookie persistence works
- [ ] Logout clears cookies
- [ ] Cookie sync with localStorage

---

## File Structure

```
src/
├── app/
│   ├── (app)/                    # Authenticated routes
│   │   ├── jobs/
│   │   │   ├── [id]/
│   │   │   │   ├── page.tsx     # ✅ Job details page
│   │   │   │   └── report/
│   │   │   │       └── page.tsx # ✅ Report form page
│   │   │   └── page.tsx
│   │   ├── sync/
│   │   │   └── page.tsx         # ✅ Sync status page
│   │   └── layout.tsx           # ✅ Auth check + cookie sync
│   └── (auth)/
│       └── select-technician/
│           └── page.tsx         # ✅ Cookie setting on selection
├── components/
│   ├── jobs/
│   │   └── JobDetails.tsx
│   ├── reports/
│   │   └── ReportForm.tsx
│   └── sync/
│       ├── SyncStatusWidget.tsx
│       └── SyncQueue.tsx
├── lib/
│   └── utils/
│       └── cookies.ts           # ✅ Cookie utilities
├── store/
│   └── authStore.ts             # ✅ Enhanced with cookie sync
└── middleware.ts                 # ✅ Authentication middleware
```

---

## Environment Variables

No additional environment variables required for these features. The app uses existing configuration:

- `NEXT_PUBLIC_API_BASE_URL` - Backend API base URL

---

## Browser Compatibility

Authentication via cookies is supported by all modern browsers:
- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile browsers (iOS Safari, Chrome Mobile)

---

## Security Considerations

1. **Cookie Security**:
   - Cookies are set with `path=/` to be available app-wide
   - 30-day expiration for automatic cleanup
   - No sensitive data stored (only IDs)
   - Should add `Secure` flag in production (HTTPS)
   - Consider `HttpOnly` for enhanced security (requires server-side setup)

2. **XSS Protection**:
   - All user inputs are sanitized
   - React's default XSS protection via JSX
   - No dangerouslySetInnerHTML usage

3. **CSRF Protection**:
   - Consider implementing CSRF tokens for mutations
   - Use SameSite cookie attribute in production

---

## Performance Optimizations

1. **Code Splitting**: Each page loads only required components
2. **Lazy Loading**: Heavy components loaded on demand
3. **Optimistic Updates**: Instant UI feedback
4. **Cache-First**: Fast initial loads from IndexedDB
5. **Background Sync**: Non-blocking sync operations

---

## Future Enhancements

1. **Server-Side Auth**:
   - Implement JWT tokens
   - Add refresh token mechanism
   - Server-side session management

2. **Enhanced Security**:
   - Add HttpOnly cookies
   - Implement CSRF protection
   - Add rate limiting

3. **Advanced Sync**:
   - Conflict resolution for concurrent edits
   - Partial sync for large datasets
   - Delta sync for efficiency

4. **Progressive Enhancement**:
   - Add push notifications for job updates
   - Background fetch for job data
   - Native share API for reports

---

## Troubleshooting

### Issue: Middleware redirect loop

**Cause**: Cookie not being set or cleared incorrectly

**Solution**:
1. Check browser dev tools → Application → Cookies
2. Verify `master-id` cookie exists when logged in
3. Clear all cookies and localStorage, try again
4. Check middleware matcher configuration

### Issue: "Not authenticated" after refresh

**Cause**: Cookie expired or localStorage cleared

**Solution**:
1. Check cookie expiration (default: 30 days)
2. Verify localStorage has `onsite-auth` key
3. Re-select technician to re-authenticate

### Issue: Sync not working

**Cause**: Offline or backend unavailable

**Solution**:
1. Check online indicator in header
2. Verify backend API is accessible
3. Check browser console for network errors
4. Try manual sync from /sync page

---

## Conclusion

All requested pages and authentication infrastructure have been successfully implemented with:

✅ Job Details Page with full functionality
✅ Report Form with offline-first capabilities
✅ Sync Status Page with queue management
✅ Authentication Middleware with cookie-based checks
✅ Cookie utilities for consistent auth management
✅ Enhanced auth store with automatic cookie sync
✅ Comprehensive error handling
✅ Offline-first architecture throughout

The application is now ready for testing and deployment.
