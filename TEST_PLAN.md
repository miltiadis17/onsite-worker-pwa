# PWA Testing Plan - On-Site Worker

## Overview

Comprehensive testing plan for the On-Site Worker PWA covering offline functionality, synchronization, PWA installation, performance, and mobile compatibility.

---

## Test Environment

### Local Testing
- **URL**: http://localhost:3000 (development) / http://localhost:3000 (production build)
- **Browser**: Chrome 120+, Edge 120+, Firefox 121+, Safari 17+
- **Tools**: Chrome DevTools, Lighthouse, Network throttling

### Production Testing
- **URL**: [Your production URL]
- **Protocol**: HTTPS (required for PWA)
- **SSL**: Valid certificate required

---

## 1. Offline Mode Testing

### Test Case 1.1: Basic Offline Functionality
**Objective**: Verify app loads and works when offline

**Steps**:
1. Open app in Chrome
2. Navigate to `/jobs` page
3. Open DevTools (F12) → Network tab
4. Check ☑️ "Offline" checkbox
5. Refresh page (Cmd+R / Ctrl+R)
6. Navigate to different pages

**Expected Results**:
- ✅ App loads successfully from cache
- ✅ All previously visited pages work
- ✅ UI shows offline indicator
- ✅ No blank screens or errors
- ✅ Navigation works smoothly

**Test Data**:
```
Pages to test:
- /jobs (job list)
- /jobs/[id] (job details)
- /sync (sync status)
- /select-technician (auth page)
```

### Test Case 1.2: Offline Data Access
**Objective**: Verify cached data is accessible offline

**Steps**:
1. While ONLINE: Load jobs list, open a job detail
2. Go OFFLINE (DevTools → Network → Offline)
3. Navigate to `/jobs`
4. Open previously viewed job
5. Check job details display

**Expected Results**:
- ✅ Jobs list shows cached jobs
- ✅ Job details show complete information
- ✅ Images/icons load from cache
- ✅ No network errors in console

### Test Case 1.3: Offline Report Creation
**Objective**: Verify reports can be created offline

**Steps**:
1. Go OFFLINE
2. Navigate to a job
3. Click "Create Report"
4. Fill in report form:
   - Description: "Test offline report"
   - Materials: Add 2-3 items
   - Photos: Skip (optional)
5. Submit report

**Expected Results**:
- ✅ Form submits successfully
- ✅ Toast: "Saved locally, will sync when online"
- ✅ Report appears in job's report list
- ✅ Report status: "pending" (yellow badge)
- ✅ Report visible on `/sync` page

### Test Case 1.4: Offline Fallback Page
**Objective**: Test offline fallback for uncached pages

**Steps**:
1. Visit homepage only (don't navigate elsewhere)
2. Go OFFLINE
3. Navigate to `/jobs/new-uncached-id`

**Expected Results**:
- ✅ `/offline` fallback page displays
- ✅ Clear message: "This page is unavailable offline"
- ✅ Button to navigate to cached pages
- ✅ Online indicator shows "offline"

---

## 2. Synchronization Testing

### Test Case 2.1: Basic Sync Flow
**Objective**: Verify offline data syncs when online

**Steps**:
1. Go OFFLINE
2. Create 2 reports (different jobs)
3. Check `/sync` page - should show 2 pending
4. Go ONLINE
5. Wait for auto-sync (or click "Sync Now")
6. Check sync status

**Expected Results**:
- ✅ Auto-sync triggers within 5 seconds
- ✅ Progress indicator shows during sync
- ✅ Reports status changes to "synced" (green)
- ✅ Toast: "2 reports synced"
- ✅ Pending count: 0

### Test Case 2.2: Exponential Backoff Retry
**Objective**: Test retry mechanism with backoff

**Steps**:
1. Setup: Modify `/api/reports` to return 500 error
2. Create report OFFLINE
3. Go ONLINE
4. Watch console for retry attempts

**Expected Results**:
- ✅ Console shows retry attempts:
  ```
  [Sync] Attempt 1 failed, retry in ~1s
  [Sync] Attempt 2 failed, retry in ~2s
  [Sync] Attempt 3 failed, retry in ~4s
  [Sync] Attempt 4 failed, retry in ~8s
  [Sync] Attempt 5 failed, retry in ~16s
  [Sync] Max retries exceeded
  ```
- ✅ Delays approximately double each time
- ✅ After 5 attempts, report marked "failed"

### Test Case 2.3: Manual Retry
**Objective**: Test manual retry of failed items

**Steps**:
1. Create report that fails sync (from 2.2)
2. Navigate to `/sync` page
3. Check "Failed" section
4. Fix API (remove error)
5. Click "Retry All" button

**Expected Results**:
- ✅ Failed reports show with red badge
- ✅ "Retry All" button visible
- ✅ Click triggers immediate retry
- ✅ Failed reports sync successfully
- ✅ Status changes to "synced"

### Test Case 2.4: Background Sync (Chrome Only)
**Objective**: Test Background Sync API

**Steps**:
1. Go OFFLINE
2. Create report
3. DevTools → Application → Background Sync
4. Verify "sync-reports" registration
5. Go ONLINE
6. Watch for automatic sync

**Expected Results**:
- ✅ Sync registered in Background Sync
- ✅ Auto-fires when online (browser dependent)
- ✅ Notification: "Reports synced"
- ✅ Works even if tab not focused

**Note**: Background Sync only in Chrome/Edge. Firefox/Safari use fallback.

### Test Case 2.5: Conflict Resolution
**Objective**: Test last-write-wins strategy

**Steps**:
1. Create report offline (Timestamp T1)
2. Simulate server conflict (409 response)
3. Trigger sync

**Expected Results**:
- ✅ Console warns: "Conflict detected, applying last-write-wins"
- ✅ Report synced (last write wins)
- ✅ No data loss
- ✅ Status: "synced"

---

## 3. PWA Installation Testing

### Test Case 3.1: Desktop Installation (Chrome)
**Objective**: Test PWA install on desktop

**Steps**:
1. Open app in Chrome
2. Look for install icon (⊕) in address bar
3. Click install button
4. Accept installation prompt

**Expected Results**:
- ✅ Install icon appears in address bar
- ✅ Install prompt shows app info:
  - Name: "On-Site Worker"
  - Icon: Blue toolbox icon
- ✅ App installs to system
- ✅ Opens in standalone window (no browser UI)
- ✅ App icon in applications/taskbar

### Test Case 3.2: Manifest Validation
**Objective**: Verify manifest.json is correct

**Steps**:
1. Open DevTools → Application → Manifest
2. Verify fields

**Expected Results**:
- ✅ Name: "On-Site Worker - Field Service Management"
- ✅ Short name: "OnSite Worker"
- ✅ Start URL: `/`
- ✅ Display: `standalone`
- ✅ Theme color: `#3b82f6` (blue)
- ✅ Icons: 8 icons (72px-512px)
- ✅ Shortcuts: "Мои заявки", "Синхронизация"

### Test Case 3.3: Service Worker Registration
**Objective**: Verify SW registers and activates

**Steps**:
1. DevTools → Application → Service Workers
2. Check SW status

**Expected Results**:
- ✅ Status: "activated and running"
- ✅ Source: `/sw.js`
- ✅ Scope: `/`
- ✅ No errors in console
- ✅ Update on reload works

### Test Case 3.4: App Shortcuts
**Objective**: Test PWA shortcuts work

**Steps (After Installation)**:
1. Right-click app icon (desktop)
2. Check shortcuts menu

**Expected Results**:
- ✅ Shortcut: "Мои заявки" → `/jobs`
- ✅ Shortcut: "Синхронизация" → `/sync`
- ✅ Clicking shortcuts opens correct pages

---

## 4. Performance Testing

### Test Case 4.1: Lighthouse Audit
**Objective**: Verify PWA and performance scores

**Steps**:
1. Open app in Chrome (incognito)
2. DevTools → Lighthouse
3. Select: Performance, PWA, Accessibility
4. Run audit

**Expected Results**:
- ✅ PWA Score: 90-100
- ✅ Performance: 90+ (first load)
- ✅ Performance: 95+ (cached)
- ✅ Accessibility: 90+
- ✅ Best Practices: 90+

### Test Case 4.2: Time to Interactive (TTI)
**Objective**: Measure TTI with cache

**Steps**:
1. First visit (cold start)
2. Measure TTI in Lighthouse
3. Refresh page (warm start)
4. Measure TTI again

**Expected Results**:
- ✅ Cold start TTI: < 3 seconds
- ✅ Warm start TTI: < 1 second ⭐
- ✅ First Contentful Paint: < 1.5s
- ✅ Largest Contentful Paint: < 2.5s

### Test Case 4.3: Bundle Size
**Objective**: Verify bundle size is optimized

**Steps**:
1. Check build output
2. Analyze First Load JS

**Expected Results**:
- ✅ Main bundle: < 100KB (currently 89.5KB)
- ✅ Individual pages: < 15KB
- ✅ Code splitting working
- ✅ No duplicate dependencies

### Test Case 4.4: Cache Performance
**Objective**: Test cache hit rates

**Steps**:
1. Load app fully (all pages)
2. DevTools → Network
3. Refresh page
4. Check "from ServiceWorker" entries

**Expected Results**:
- ✅ Static resources: 100% cache hit
- ✅ API calls: NetworkFirst (fresh when possible)
- ✅ Images: CacheFirst
- ✅ No unnecessary network requests

### Test Case 4.5: 3G Network Simulation
**Objective**: Test on slow network

**Steps**:
1. DevTools → Network
2. Throttling: "Slow 3G"
3. Hard refresh (Cmd+Shift+R)
4. Measure load time

**Expected Results**:
- ✅ Page loads within 5 seconds
- ✅ Critical content visible < 3 seconds
- ✅ Progressive enhancement works
- ✅ No timeout errors

---

## 5. Optimistic Updates Testing

### Test Case 5.1: Create Report (Optimistic)
**Objective**: Verify instant UI updates

**Steps**:
1. Go to job details
2. Click "Create Report"
3. Fill form quickly
4. Submit
5. Measure UI response time

**Expected Results**:
- ✅ UI updates instantly (< 50ms)
- ✅ No loading spinner
- ✅ Report appears in list immediately
- ✅ Toast shows immediately
- ✅ Network request happens in background

### Test Case 5.2: Update Job Status (Optimistic)
**Objective**: Test job status updates

**Steps**:
1. Go to job details (status: "new")
2. Click "Start Work"
3. Observe UI

**Expected Results**:
- ✅ Status badge changes instantly
- ✅ Button changes instantly
- ✅ No loading state
- ✅ Smooth transition

### Test Case 5.3: Optimistic Update Rollback
**Objective**: Test rollback on error

**Steps**:
1. Setup: Make API return 500 error
2. Create report
3. Watch UI

**Expected Results**:
- ✅ UI updates instantly (optimistic)
- ✅ After error, UI rolls back
- ✅ Error toast shown
- ✅ Data still in IndexedDB (safe)
- ✅ Will retry later

---

## 6. Mobile Device Testing

### Test Case 6.1: iOS Safari Installation
**Objective**: Test PWA install on iOS

**Steps**:
1. Open app in Safari (iOS)
2. Tap Share button (□↑)
3. Scroll to "Add to Home Screen"
4. Tap "Add"

**Expected Results**:
- ✅ Icon appears on home screen
- ✅ Icon: Toolbox design
- ✅ Name: "OnSite Worker"
- ✅ Opens in full screen (no Safari UI)
- ✅ Standalone display mode

### Test Case 6.2: Android Chrome Installation
**Objective**: Test PWA install on Android

**Steps**:
1. Open app in Chrome (Android)
2. Wait for install banner
3. OR: Menu → "Add to Home Screen"
4. Accept prompt

**Expected Results**:
- ✅ Install banner appears automatically
- ✅ Icon appears on home screen
- ✅ Opens in full screen
- ✅ System back button works
- ✅ Notification permission requested

### Test Case 6.3: Mobile Offline Functionality
**Objective**: Test offline on mobile

**Steps**:
1. On mobile device
2. Enable Airplane mode
3. Open installed PWA
4. Navigate through app

**Expected Results**:
- ✅ App opens without network
- ✅ Previously loaded data accessible
- ✅ Can create reports
- ✅ Offline indicator visible
- ✅ Smooth performance

### Test Case 6.4: Mobile Touch Interactions
**Objective**: Test touch-friendly UI

**Steps**:
1. On mobile device
2. Test all interactive elements:
   - Buttons
   - Forms
   - Navigation
   - Cards

**Expected Results**:
- ✅ All buttons easily tappable (44x44px minimum)
- ✅ No accidental taps
- ✅ Smooth scrolling
- ✅ Touch feedback (active states)
- ✅ No horizontal scroll

### Test Case 6.5: Mobile Sync
**Objective**: Test sync on mobile network

**Steps**:
1. Create report in airplane mode
2. Disable airplane mode
3. Watch for sync

**Expected Results**:
- ✅ Sync triggers automatically
- ✅ Notification shows (if permission granted)
- ✅ Sync completes successfully
- ✅ No excessive battery drain

---

## 7. IndexedDB Testing

### Test Case 7.1: Data Persistence
**Objective**: Verify data persists

**Steps**:
1. Create 3 reports
2. Close browser completely
3. Reopen app
4. Navigate to `/sync`

**Expected Results**:
- ✅ All reports still present
- ✅ Sync status preserved
- ✅ No data loss

### Test Case 7.2: IndexedDB Inspection
**Objective**: Verify IndexedDB structure

**Steps**:
1. DevTools → Application → IndexedDB
2. Expand "onsite-worker-db"
3. Check object stores

**Expected Results**:
- ✅ Database: "onsite-worker-db"
- ✅ Stores: jobs, reports, materials, masters
- ✅ Data properly structured
- ✅ Indexes work correctly

---

## 8. Error Handling Testing

### Test Case 8.1: Network Errors
**Objective**: Test graceful error handling

**Steps**:
1. Go ONLINE
2. Create report
3. While syncing, go OFFLINE
4. Observe behavior

**Expected Results**:
- ✅ Error caught gracefully
- ✅ Report queued for retry
- ✅ User-friendly error message
- ✅ No app crash

### Test Case 8.2: API Errors
**Objective**: Test API error handling

**Steps**:
1. Setup: Make API return different errors:
   - 400 Bad Request
   - 404 Not Found
   - 500 Server Error

**Expected Results**:
- ✅ 4xx: No retry, show error
- ✅ 5xx: Retry with backoff
- ✅ Network: Retry with backoff
- ✅ All: User informed

---

## 9. Browser Compatibility Testing

### Test Case 9.1: Chrome/Edge
**Browser**: Chrome 120+, Edge 120+

**Expected Results**:
- ✅ Full functionality
- ✅ Background Sync works
- ✅ Install prompt works
- ✅ All features supported

### Test Case 9.2: Firefox
**Browser**: Firefox 121+

**Expected Results**:
- ✅ Core functionality works
- ⚠️ Background Sync: fallback used
- ✅ Service Worker works
- ✅ Offline mode works

### Test Case 9.3: Safari
**Browser**: Safari 17+ (Desktop), iOS Safari 15+

**Expected Results**:
- ✅ Core functionality works
- ❌ Background Sync: fallback used
- ✅ Service Worker works (iOS 11.3+)
- ⚠️ Limited storage quota
- ✅ Manual install only (iOS)

---

## 10. Accessibility Testing

### Test Case 10.1: Keyboard Navigation
**Objective**: Test keyboard-only usage

**Steps**:
1. Navigate app using only keyboard
2. Use Tab to move between elements
3. Use Enter/Space to activate

**Expected Results**:
- ✅ All interactive elements reachable
- ✅ Focus visible (outline)
- ✅ Logical tab order
- ✅ No keyboard traps

### Test Case 10.2: Screen Reader
**Objective**: Test with screen reader

**Steps**:
1. Enable screen reader (VoiceOver/NVDA)
2. Navigate through app
3. Create a report

**Expected Results**:
- ✅ All content announced
- ✅ Buttons have labels
- ✅ Forms properly labeled
- ✅ Status messages announced

---

## Test Report Template

### Test Execution Summary

**Date**: [Test Date]
**Tester**: [Name]
**Environment**: [Browser/Device]
**Build**: [Version/Commit]

### Results Overview

| Category | Tests | Passed | Failed | Skipped |
|----------|-------|--------|--------|---------|
| Offline Mode | 4 | - | - | - |
| Synchronization | 5 | - | - | - |
| PWA Installation | 4 | - | - | - |
| Performance | 5 | - | - | - |
| Optimistic Updates | 3 | - | - | - |
| Mobile | 5 | - | - | - |
| IndexedDB | 2 | - | - | - |
| Error Handling | 2 | - | - | - |
| Browser Compat | 3 | - | - | - |
| Accessibility | 2 | - | - | - |
| **TOTAL** | **35** | - | - | - |

### Critical Issues

[List any blocking issues]

### Non-Critical Issues

[List minor issues]

### Performance Metrics

- **TTI (cold)**: ___ seconds
- **TTI (warm)**: ___ seconds
- **PWA Score**: ___ / 100
- **Performance Score**: ___ / 100
- **Bundle Size**: ___ KB

### Recommendations

[List recommendations for improvements]

---

## Automated Testing Script

```bash
#!/bin/bash
# Quick PWA Test Script

echo "🧪 Starting PWA Tests..."

# 1. Build check
echo "📦 Building app..."
npm run build || exit 1

# 2. Start server
echo "🚀 Starting server..."
npm start &
SERVER_PID=$!
sleep 5

# 3. Run Lighthouse
echo "🔍 Running Lighthouse..."
npx lighthouse http://localhost:3000 \
  --output html \
  --output-path ./lighthouse-report.html \
  --only-categories=pwa,performance,accessibility

# 4. Check results
echo "✅ Tests complete!"
echo "📊 View report: ./lighthouse-report.html"

# Cleanup
kill $SERVER_PID
```

---

## Testing Checklist

Before release, verify:

- [ ] All tests pass in Chrome
- [ ] All tests pass in Edge
- [ ] Core tests pass in Firefox
- [ ] Core tests pass in Safari
- [ ] Mobile tests pass on iOS
- [ ] Mobile tests pass on Android
- [ ] Lighthouse PWA score ≥ 90
- [ ] Lighthouse Performance ≥ 90
- [ ] TTI with cache ≤ 1 second
- [ ] Offline mode works
- [ ] Sync works reliably
- [ ] PWA installs successfully
- [ ] No critical bugs
- [ ] Documentation updated

---

## Continuous Testing

### Daily Checks
- [ ] Offline mode still works
- [ ] Sync completing successfully
- [ ] No console errors

### Weekly Checks
- [ ] Run full Lighthouse audit
- [ ] Check IndexedDB size
- [ ] Monitor sync success rate

### Before Each Release
- [ ] Run full test suite
- [ ] Test on real devices
- [ ] Performance regression check
- [ ] Security audit

---

*Version: 1.0.0*
*Last Updated: December 3, 2024*
