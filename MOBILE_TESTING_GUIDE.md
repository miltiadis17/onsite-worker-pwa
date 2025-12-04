# Mobile Testing Guide - On-Site Worker PWA

This guide provides step-by-step instructions for testing the On-Site Worker PWA on iOS Safari and Android Chrome.

---

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [iOS Safari Testing](#ios-safari-testing)
3. [Android Chrome Testing](#android-chrome-testing)
4. [Test Checklist](#test-checklist)
5. [Common Issues](#common-issues)

---

## Prerequisites

### Required Setup

1. **Development Server Access**
   - Ensure dev server is running and accessible on local network
   - Get your local IP address: `ifconfig | grep "inet " | grep -v 127.0.0.1`
   - Example: `http://192.168.1.100:3000`

2. **Mobile Devices**
   - iOS device with iOS 11.3+ (for PWA support)
   - Android device with Chrome 80+ (for full PWA support)

3. **Network Configuration**
   - Both mobile devices on same WiFi as development machine
   - OR use HTTPS with ngrok/tunneling service for remote testing

### Production vs Development Testing

**Development Testing** (http://localhost:3000):
- Service Worker disabled in dev mode by default
- Use production build: `npm run build && npm start`
- Access via local network IP

**Production Testing** (HTTPS required for full PWA features):
- Deploy to Vercel/Netlify or use ngrok
- Command: `ngrok http 3000`
- Use provided HTTPS URL

---

## iOS Safari Testing

### 1. PWA Installation

#### Step 1: Access the App
1. Open Safari on your iOS device
2. Navigate to the app URL (e.g., `http://192.168.1.100:3000`)
3. Wait for the page to fully load

#### Step 2: Add to Home Screen
1. Tap the **Share** button (square with arrow pointing up) at the bottom of Safari
2. Scroll down and tap **"Add to Home Screen"**
3. Verify the app icon, name, and URL are correct
4. Tap **"Add"** in the top-right corner

**Expected Result:**
- App icon appears on home screen with correct icon (blue helmet)
- App name displays as "OnSite Worker" or "On-Site Worker"

#### Step 3: Launch PWA
1. Tap the app icon on your home screen
2. App should launch in standalone mode (no Safari UI)

**Expected Result:**
- No Safari browser UI visible (no URL bar, no navigation controls)
- App fills the entire screen
- Status bar matches app theme color (blue)

### 2. Offline Mode Testing

#### Test Case: Basic Offline Functionality
1. **Go Online First:**
   - Launch the PWA from home screen
   - Navigate to Jobs page
   - Verify jobs list loads successfully
   - Open a job detail page
   - Navigate back to jobs list

2. **Go Offline:**
   - Enable Airplane Mode on iOS device
   - OR turn off WiFi in Settings

3. **Test Offline Navigation:**
   - Navigate between previously visited pages (Jobs, Job Details)
   - **Expected:** Pages load instantly from cache
   - **Expected:** "Offline" indicator appears in header/status

4. **Test Offline Limitations:**
   - Try to navigate to unvisited page
   - **Expected:** Offline fallback page displays
   - **Expected:** Clear message about being offline

#### Test Case: Create Report Offline
1. **With device offline:**
   - Open a job from jobs list
   - Tap "Create Report" button
   - Fill in report form:
     - Description: "Test offline report from iOS"
     - Add 2-3 materials with quantities
     - Optionally add photos (from camera or library)
   - Submit the report

2. **Verify Offline Storage:**
   - **Expected:** Success toast message appears
   - **Expected:** Report saved with "Pending" status
   - **Expected:** Job status changes to "Completed" (optimistic update)
   - Navigate to Sync page
   - **Expected:** Report appears in "Pending Sync" queue

3. **Test Data Persistence:**
   - Close the PWA completely (swipe up to close)
   - Force close by swiping away from app switcher
   - Reopen the PWA from home screen
   - **Expected:** Pending report still visible in Sync queue
   - **Expected:** Job still shows "Completed" status

### 3. Sync Testing

#### Test Case: Auto-Sync on Network Restore
1. **With reports pending:**
   - Verify at least 1 report in "Pending" status
   - Disable Airplane Mode OR re-enable WiFi
   - Wait 5-10 seconds

2. **Observe Auto-Sync:**
   - **Expected:** "Online" indicator appears in header
   - **Expected:** Sync icon animates or shows activity
   - **Expected:** Toast notification: "Syncing data..."
   - Navigate to Sync page
   - **Expected:** Pending report moves to "Synced" status
   - **Expected:** Success count increments

#### Test Case: Manual Sync
1. **Prepare:**
   - Create 2-3 reports while offline
   - Go back online

2. **Manual Sync:**
   - Navigate to Sync page (`/sync`)
   - Tap "Sync Now" button
   - **Expected:** Loading indicator appears
   - **Expected:** Progress updates visible
   - **Expected:** Success message shows number of synced reports

3. **Verify Server Sync:**
   - Open desktop browser
   - Login to backend admin panel
   - **Expected:** Reports visible on server with correct data

### 4. Performance Testing

#### Test Case: Time to Interactive (TTI)
1. **Cold Start (First Visit):**
   - Clear Safari cache: Settings > Safari > Clear History and Website Data
   - Launch PWA from home screen
   - Use stopwatch to measure time until interactive
   - **Target:** TTI ≤ 3 seconds on 3G, ≤ 1.5s on WiFi

2. **Warm Start (With Cache):**
   - Close and reopen PWA
   - Measure time to interactive
   - **Target:** TTI ≤ 1 second

3. **Offline Load:**
   - Enable Airplane Mode
   - Close and reopen PWA
   - Measure time to interactive
   - **Target:** TTI ≤ 500ms (instant from cache)

#### Test Case: Navigation Performance
1. Navigate between pages:
   - Jobs List → Job Detail → Report Form → Sync Page
2. Measure perceived performance
   - **Expected:** Transitions feel instant (<100ms)
   - **Expected:** No loading spinners for cached content

### 5. iOS-Specific Tests

#### Test Case: Background Sync (Limited Support)
1. Create report offline
2. Go online but don't open the app
3. Wait 30 seconds to 1 minute
4. Open the app
5. **Expected (iOS):** Sync triggers when app opens
6. **Note:** iOS has limited background sync support

#### Test Case: Push Notifications (If Implemented)
1. Allow notifications when prompted
2. Trigger notification from backend
3. **Expected:** Notification appears even when app closed

#### Test Case: Home Screen Icon
1. Verify icon quality on different devices:
   - iPhone (standard): 180×180px icon should be crisp
   - iPad: 167×167px icon should be crisp
2. Long-press icon for 3D Touch/Haptic Touch
   - **Expected:** Quick actions menu (if shortcuts configured)

### 6. Camera and Photo Testing

#### Test Case: Camera Access
1. Create a report
2. Tap "Add Photo" button
3. Select "Take Photo"
4. **Expected:** Camera permission prompt appears (first time)
5. Grant permission
6. **Expected:** Camera opens in-app
7. Take a photo
8. **Expected:** Photo preview appears
9. Submit report
10. **Expected:** Photo included in report

#### Test Case: Photo Library Access
1. Create a report
2. Tap "Add Photo" button
3. Select "Choose from Library"
4. **Expected:** Photo library permission prompt appears (first time)
5. Grant permission
6. Select 2-3 photos
7. **Expected:** Photos added to report preview
8. Submit report offline
9. **Expected:** Photos stored locally (IndexedDB)
10. Go online and sync
11. **Expected:** Photos upload to server

---

## Android Chrome Testing

### 1. PWA Installation

#### Step 1: Access the App
1. Open Chrome on your Android device
2. Navigate to the app URL (e.g., `http://192.168.1.100:3000`)
3. Wait for the page to fully load

#### Step 2: Install via Banner (Automatic)
1. **If install banner appears:**
   - Wait for "Add On-Site Worker to Home screen" banner at bottom
   - Tap "Install" or "Add"
   - **Expected:** Installation dialog appears
   - Confirm installation

2. **If no banner appears (manual install):**
   - Tap Chrome menu (three dots) in top-right
   - Tap "Install app" or "Add to Home screen"
   - **Expected:** Installation dialog appears
   - Confirm installation

**Expected Result:**
- App icon appears on home screen and app drawer
- Icon quality is sharp (192×192px or 512×512px)
- App name is "On-Site Worker" or "OnSite Worker"

#### Step 3: Launch PWA
1. Tap the app icon on home screen
2. App should launch in standalone mode

**Expected Result:**
- No Chrome browser UI visible (no URL bar, no tabs)
- App fills the entire screen
- Status bar/navigation bar color matches theme (blue)

### 2. Offline Mode Testing

#### Test Case: Basic Offline Functionality
1. **Go Online First:**
   - Launch the PWA from home screen
   - Navigate to Jobs page
   - Verify jobs list loads successfully
   - Open 2-3 job detail pages
   - Navigate back to jobs list

2. **Go Offline:**
   - Swipe down from top to open Quick Settings
   - Enable Airplane Mode
   - OR disable WiFi and Mobile Data

3. **Test Offline Navigation:**
   - Navigate between previously visited pages (Jobs, Job Details)
   - **Expected:** Pages load instantly from cache
   - **Expected:** "Offline" indicator visible in UI

4. **Test Offline Fallback:**
   - Try to navigate to unvisited page
   - **Expected:** Offline fallback page displays with:
     - Clear "You're Offline" message
     - Navigation options to cached pages
     - Auto-redirect when back online

#### Test Case: Create Report Offline
1. **With device offline:**
   - Open a job from jobs list
   - Tap "Create Report" button
   - Fill in report form:
     - Description: "Test offline report from Android"
     - Add materials: Select 2-3 materials with quantities
     - Add photos: Use camera or select from gallery
   - Tap "Submit Report"

2. **Verify Offline Storage:**
   - **Expected:** Success toast: "Report saved (will sync when online)"
   - **Expected:** Report shows "Pending" sync status
   - **Expected:** Job status immediately changes to "Completed"
   - Navigate to Sync page (`/sync`)
   - **Expected:** Report listed in "Pending Sync" section (1 pending)

3. **Test Data Persistence:**
   - Close the PWA completely:
     - Recent apps button
     - Swipe away On-Site Worker app
   - Wait 10 seconds
   - Reopen the PWA from home screen
   - Navigate to Sync page
   - **Expected:** Pending report still present
   - **Expected:** All data intact (description, materials, photos)

### 3. Sync Testing

#### Test Case: Background Sync (Android Feature)
1. **Prepare:**
   - Create 2-3 reports while offline
   - Verify reports in "Pending" status
   - Close the PWA app completely (swipe away from recent apps)

2. **Go Online Without Opening App:**
   - Disable Airplane Mode
   - Wait 30-60 seconds
   - **Do not open the app yet**

3. **Check Background Sync:**
   - Open the PWA after waiting
   - Navigate to Sync page
   - **Expected (Chrome):** Reports already synced in background
   - **Expected:** Notification: "2 reports synced successfully"

4. **Verify Sync Completion:**
   - All reports show "Synced" status
   - Sync timestamp is recent (during background period)

#### Test Case: Auto-Sync on Network Restore
1. **With reports pending:**
   - Keep app open in foreground
   - Device offline with pending reports
   - Go back online (disable Airplane Mode)

2. **Observe Immediate Sync:**
   - **Expected:** Within 2-3 seconds:
     - "Online" status indicator appears
     - Sync animation/spinner activates
     - Toast: "Syncing 2 reports..."
   - **Expected:** Within 5-10 seconds:
     - Toast: "Successfully synced 2 reports"
     - Pending count drops to 0
     - Reports move to "Synced" section

#### Test Case: Manual Sync
1. **Prepare:**
   - Create reports while offline
   - Go back online

2. **Trigger Manual Sync:**
   - Navigate to Sync page
   - Tap "Sync Now" button
   - **Expected:**
     - Button shows loading state
     - Progress indicator appears
     - Each report syncs sequentially

3. **Verify Results:**
   - Success count increments for each synced report
   - Failed count remains 0 (if no errors)
   - All reports move to "Synced" status

#### Test Case: Exponential Backoff (Failure Scenario)
**Prerequisites:** Need to simulate API failure (requires backend cooperation or network interception)

1. **Simulate Server Error:**
   - Create report offline
   - Go online
   - Configure backend to return 500 errors (or use network proxy)

2. **Observe Retry Behavior:**
   - First attempt fails immediately
   - Watch Sync page for retry attempts
   - **Expected retry delays:**
     - Retry 1: ~1 second
     - Retry 2: ~2 seconds
     - Retry 3: ~4 seconds
     - Retry 4: ~8 seconds
     - Retry 5: ~16 seconds
   - After 5 failures: Report marked as "Failed"

3. **Verify UI Feedback:**
   - Failed count increments
   - Report shows "Failed" status
   - Error message displayed
   - Retry button available for manual retry

### 4. Performance Testing

#### Test Case: Time to Interactive (TTI)
1. **Cold Start (First Visit):**
   - Clear Chrome data: Settings > Apps > Chrome > Storage > Clear Cache
   - Launch PWA from home screen
   - Start timer when screen is tapped
   - Stop timer when page is interactive (can tap buttons)
   - **Target:** TTI ≤ 2 seconds on 4G, ≤ 1 second on WiFi

2. **Warm Start (With Cache):**
   - Close and reopen PWA
   - Measure time to interactive
   - **Target:** TTI ≤ 1 second

3. **Offline Load:**
   - Enable Airplane Mode
   - Close and reopen PWA
   - Measure time to interactive
   - **Target:** TTI ≤ 500ms (near-instant from cache)

#### Test Case: List Scrolling Performance
1. Navigate to Jobs page with 20+ jobs
2. Scroll rapidly up and down
3. **Expected:**
   - Smooth 60 FPS scrolling
   - No jank or stuttering
   - Images load progressively

#### Test Case: Form Input Performance
1. Open Report form
2. Type quickly in description field
3. **Expected:**
   - No input lag
   - Character appears immediately
   - Auto-save debounces properly (if implemented)

### 5. Android-Specific Tests

#### Test Case: Chrome Custom Tabs Integration
1. Tap external link (if any in app)
2. **Expected:** Chrome Custom Tab opens
3. **Expected:** Back button returns to PWA context

#### Test Case: Share Target (If Configured)
1. Open another app (e.g., Gallery, Camera)
2. Take or select a photo
3. Tap Share button
4. **Expected:** "On-Site Worker" appears in share sheet
5. Select app
6. **Expected:** Opens report form with photo pre-attached

#### Test Case: Add to Home Screen Behavior
1. Install PWA
2. Install again from Chrome (if possible)
3. **Expected:** Existing installation updated, not duplicated

#### Test Case: Notification Handling
1. Trigger sync completion notification
2. Tap notification
3. **Expected:** Opens PWA to Sync page
4. **Expected:** Notification dismissed

### 6. Camera and Storage Testing

#### Test Case: Camera Capture
1. Create report
2. Tap "Add Photo"
3. Select "Take Photo"
4. **Expected:** Camera permission prompt (first time)
5. Grant permission
6. **Expected:** Camera opens within PWA context
7. Take photo
8. **Expected:** Photo immediately appears in preview
9. Take 3-4 more photos
10. **Expected:** All photos stored in IndexedDB

#### Test Case: Photo Compression (If Implemented)
1. Take photo with high-resolution camera
2. Check photo file size in report data
3. **Expected:** Photo compressed to reasonable size (<1MB)
4. **Expected:** Quality still acceptable for field reports

#### Test Case: Storage Quota
1. Create 20+ reports with 5 photos each
2. Navigate to Sync page
3. Check storage usage indicator (if displayed)
4. **Expected:** App uses ~50-100MB storage
5. **Expected:** No storage quota errors

---

## Test Checklist

Use this checklist to track testing progress across both platforms.

### iOS Safari Checklist

- [ ] **Installation**
  - [ ] Add to Home Screen successful
  - [ ] Icon displays correctly
  - [ ] Launches in standalone mode

- [ ] **Offline Mode**
  - [ ] Cached pages load offline
  - [ ] Offline indicator shows
  - [ ] Offline fallback page works

- [ ] **Data Creation**
  - [ ] Create report offline
  - [ ] Report persists after app closure
  - [ ] Optimistic UI updates work

- [ ] **Sync**
  - [ ] Auto-sync on network restore
  - [ ] Manual sync works
  - [ ] Sync status updates correctly

- [ ] **Performance**
  - [ ] TTI ≤ 1s with cache
  - [ ] Smooth navigation
  - [ ] No performance issues

- [ ] **Media**
  - [ ] Camera access works
  - [ ] Photo library access works
  - [ ] Photos sync properly

### Android Chrome Checklist

- [ ] **Installation**
  - [ ] Install banner appears
  - [ ] Install via menu works
  - [ ] Icon displays correctly
  - [ ] Launches in standalone mode

- [ ] **Offline Mode**
  - [ ] Cached pages load offline
  - [ ] Offline indicator shows
  - [ ] Offline fallback page works

- [ ] **Data Creation**
  - [ ] Create report offline
  - [ ] Report persists after app closure
  - [ ] Optimistic UI updates work

- [ ] **Sync**
  - [ ] Background sync works (without opening app)
  - [ ] Auto-sync on network restore
  - [ ] Manual sync works
  - [ ] Exponential backoff retries work
  - [ ] Sync notifications appear

- [ ] **Performance**
  - [ ] TTI ≤ 1s with cache
  - [ ] Smooth scrolling (60 FPS)
  - [ ] No input lag

- [ ] **Media**
  - [ ] Camera access works
  - [ ] Photo gallery access works
  - [ ] Photos sync properly
  - [ ] Photo compression works (if implemented)

### Cross-Platform Tests

- [ ] **Data Sync Between Devices**
  - [ ] Create report on iOS → syncs → visible on Android
  - [ ] Create report on Android → syncs → visible on iOS
  - [ ] Conflict resolution works (last-write-wins)

- [ ] **Consistency**
  - [ ] UI looks consistent across platforms
  - [ ] Feature parity (same features on both)
  - [ ] Performance comparable

---

## Common Issues

### iOS Issues

#### Issue: PWA doesn't install
**Symptoms:** "Add to Home Screen" option missing
**Causes:**
- Not using Safari (must use Safari, not Chrome on iOS)
- iOS version < 11.3
- Device in Low Power Mode

**Solutions:**
- Use Safari browser
- Update iOS to latest version
- Disable Low Power Mode temporarily

#### Issue: PWA uninstalls after iOS update
**Symptom:** Icon missing after iOS update
**Solution:** Reinstall PWA from Safari

#### Issue: Background sync doesn't work
**Cause:** iOS has limited background sync support
**Expected Behavior:** Sync triggers when app opens, not in true background

#### Issue: Camera opens in Safari, not in PWA
**Cause:** Camera input opens external browser context
**Solution:** This is normal iOS behavior, photo still returns to PWA

### Android Issues

#### Issue: Install banner doesn't appear
**Causes:**
- PWA criteria not met (manifest, service worker, HTTPS)
- Banner recently dismissed (won't show again for 3 months)
- Development server using HTTP (use HTTPS)

**Solutions:**
- Check PWA manifest is valid: Chrome DevTools → Application → Manifest
- Use HTTPS (ngrok or deployment)
- Manually install: Chrome menu → "Install app"

#### Issue: Background sync not working
**Causes:**
- Service Worker not registered
- Chrome in Data Saver mode
- Battery optimization enabled for Chrome

**Solutions:**
- Check Service Worker: Chrome DevTools → Application → Service Workers
- Disable Data Saver: Chrome Settings → Lite mode → Off
- Disable battery optimization: Settings → Apps → Chrome → Battery → Unrestricted

#### Issue: High storage usage
**Cause:** Large photos stored uncompressed
**Solution:** Implement client-side image compression before storage

### Cross-Platform Issues

#### Issue: Sync conflicts (data loss)
**Symptom:** Report created on one device not visible on another
**Causes:**
- Last-write-wins overwrote earlier change
- Sync failed silently

**Debugging:**
- Check Sync page for failed reports
- Check browser console for errors
- Verify network connectivity during sync

#### Issue: Slow performance
**Symptoms:** TTI > 3 seconds, laggy interactions
**Causes:**
- Large bundle size
- Too many photos in IndexedDB
- No service worker caching

**Solutions:**
- Check bundle size: `npm run build` → verify First Load JS
- Implement photo compression
- Verify service worker caching: DevTools → Application → Cache Storage

---

## Reporting Issues

When reporting issues found during testing, include:

1. **Device Info:**
   - Device model (e.g., iPhone 14 Pro, Samsung Galaxy S23)
   - OS version (e.g., iOS 17.2, Android 14)
   - Browser version (Safari/Chrome version)

2. **Steps to Reproduce:**
   - Detailed step-by-step instructions
   - Exact conditions (online/offline, first time/repeat)

3. **Expected vs Actual:**
   - What should happen
   - What actually happened

4. **Screenshots/Video:**
   - Screenshots of error messages
   - Screen recording of issue (if possible)

5. **Console Logs:**
   - Browser console errors (if accessible)
   - Service Worker logs

---

## Testing Completion

Once all checklist items are complete, generate a test report:

1. Document all test results
2. Note any issues or deviations from expected behavior
3. Include performance metrics (TTI measurements)
4. Provide recommendations for improvements

Good luck with testing!
