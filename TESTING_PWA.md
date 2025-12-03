# Testing PWA - Quick Guide

## 🚀 Quick Start

### 1. Build and Run Production Mode

```bash
# Build the application
npm run build

# Start production server
npm start
```

Open http://localhost:3000

### 2. Test Service Worker

#### Chrome DevTools

1. Open DevTools (F12)
2. Go to **Application** tab
3. Click **Service Workers**
4. Verify:
   - ✅ Status: "activated and running"
   - ✅ Source: `/sw.js`
   - ✅ Scope: `/`

#### Test Registration

```javascript
// In browser console:
navigator.serviceWorker.getRegistration()
  .then(reg => console.log('SW registered:', reg))
```

### 3. Test Offline Mode

#### Method 1: Chrome DevTools

1. Open DevTools → Network tab
2. Check **"Offline"** checkbox
3. Refresh page
4. App should load from cache
5. Navigate to /jobs → should work
6. Try creating a report → should queue for sync

#### Method 2: Real Offline

1. Disconnect WiFi
2. Enable airplane mode
3. Test app functionality
4. Reports should save to IndexedDB
5. Reconnect → data syncs automatically

### 4. Test Caching

#### View Cache Storage

1. DevTools → Application → Cache Storage
2. Verify caches exist:
   - ✅ `google-fonts`
   - ✅ `static-images`
   - ✅ `static-resources`
   - ✅ `api-jobs`
   - ✅ `api-reports`
   - ✅ `api-materials`
   - ✅ `api-masters`
   - ✅ `pages`

#### Test Cache Strategies

**Static Resources (Cache First)**:
```bash
# Load image, check Network tab:
# 1st load: from network (Status: 200)
# 2nd load: from cache (Status: 200, from ServiceWorker)
```

**API Calls (Network First)**:
```bash
# Load /api/jobs:
# Online: from network, updates cache
# Offline: from cache, serves stale data
```

### 5. Test Install (PWA)

#### Desktop (Chrome)

1. Look for install icon in address bar (⊕)
2. Click to install
3. App opens in standalone window
4. Check: No browser UI (address bar, tabs)

#### Android

1. Chrome shows "Add to Home Screen" banner
2. Or: Menu → "Add to Home Screen"
3. Icon appears on home screen
4. Open from home screen
5. Verify: Opens in full screen

#### iOS (Safari)

1. Tap Share button (□↑)
2. Scroll to "Add to Home Screen"
3. Tap "Add"
4. Icon appears on home screen
5. Open from icon
6. Verify: Launches in standalone mode

### 6. Test Offline Fallback

```bash
# 1. Enable offline mode
# 2. Navigate to a new, uncached page: /unknown-page
# 3. Should redirect to /offline page
# 4. Page shows "No connection" message
# 5. Re-enable network
# 6. Page auto-redirects to previous location
```

### 7. Test Manifest

#### Verify Manifest

1. DevTools → Application → Manifest
2. Check:
   - ✅ Name: "On-Site Worker - Field Service Management"
   - ✅ Short name: "OnSite Worker"
   - ✅ Start URL: `/`
   - ✅ Display: `standalone`
   - ✅ Theme color: `#3b82f6`
   - ✅ Icons: 8 icons (72-512px)

#### Test Icons

```bash
# Check icon URLs load:
http://localhost:3000/icons/icon-72x72.svg
http://localhost:3000/icons/icon-192x192.svg
http://localhost:3000/icons/icon-512x512.svg
```

### 8. Test Sync Queue

```bash
# 1. Go offline
# 2. Navigate to /jobs/[id]/report
# 3. Create a report
# 4. Navigate to /sync
# 5. Verify report in pending queue
# 6. Go online
# 7. Reports sync automatically
# 8. Status changes to "synced"
```

### 9. Lighthouse Audit

```bash
# Install Lighthouse
npm install -g lighthouse

# Run PWA audit
lighthouse http://localhost:3000 --view

# Or use Chrome DevTools:
# 1. Open DevTools
# 2. Go to Lighthouse tab
# 3. Select "Progressive Web App"
# 4. Click "Generate report"
```

**Target Scores**:
- ✅ PWA: 100/100
- ✅ Performance: 90+
- ✅ Accessibility: 95+
- ✅ Best Practices: 95+

### 10. Test App Shortcuts

#### Desktop

1. Install PWA
2. Right-click app icon
3. Verify shortcuts:
   - Мои заявки → `/jobs`
   - Синхронизация → `/sync`

#### Android

1. Install PWA
2. Long-press app icon
3. Shortcuts appear

## 📋 Testing Checklist

### Basic PWA

- [ ] Service Worker registers successfully
- [ ] App works offline
- [ ] Manifest is valid and loads
- [ ] Icons display correctly
- [ ] Install prompt appears (desktop/Android)
- [ ] App installs to home screen
- [ ] Standalone mode works (no browser UI)

### Caching

- [ ] Static resources cache on first load
- [ ] API responses cached correctly
- [ ] Cache updates on new deployment
- [ ] Old cache cleared appropriately
- [ ] Cache storage limits respected

### Offline

- [ ] App loads from cache when offline
- [ ] Jobs page works offline
- [ ] Can create reports offline
- [ ] Data queues for sync
- [ ] Offline fallback page shows for uncached pages
- [ ] Auto-redirect when back online

### Sync

- [ ] Reports save to IndexedDB
- [ ] Sync queue shows pending items
- [ ] Manual sync triggers upload
- [ ] Auto-sync on reconnect
- [ ] Failed items marked and retryable
- [ ] Sync status updates in real-time

### Performance

- [ ] Initial load < 3 seconds
- [ ] Subsequent loads < 1 second (from cache)
- [ ] Smooth animations (60fps)
- [ ] No console errors
- [ ] Lighthouse PWA score 90+

### Cross-Browser

- [ ] Chrome (desktop + mobile)
- [ ] Edge
- [ ] Firefox
- [ ] Safari (desktop + iOS)

## 🐛 Common Issues

### Service Worker not loading

```bash
# Solution: Ensure production build
npm run build
npm start

# Not: npm run dev (SW disabled in dev)
```

### Cache not updating

```bash
# Clear all caches:
# DevTools → Application → Cache Storage → Delete all

# Or update cache version in next.config.js
```

### Offline page not showing

```bash
# Verify fallback configured:
# next.config.js → fallbacks: { document: '/offline' }

# Check /offline route exists:
# src/app/offline/page.tsx
```

### Icons not loading

```bash
# Check files exist:
ls public/icons/

# Verify manifest paths:
cat public/manifest.json | grep "icons"

# Regenerate icons:
node scripts/create-placeholder-icons.js
```

## 📊 Performance Testing

### Slow 3G Simulation

```bash
# Chrome DevTools → Network
# Throttling: Slow 3G
# Test: App should load within 5 seconds
```

### Cache Performance

```bash
# Check cache hit rate:
# Network tab → Filter: "ServiceWorker"
# All static resources should load from SW
```

### Bundle Size

```bash
# Analyze bundle:
npm run build
# Check "First Load JS" in build output
# Should be < 100KB for initial load
```

## ✅ Success Criteria

Your PWA is ready when:

1. ✅ Lighthouse PWA score = 100
2. ✅ Works completely offline
3. ✅ Installs on all platforms
4. ✅ No console errors
5. ✅ Fast load times (< 3s on 3G)
6. ✅ Sync queue functions correctly
7. ✅ All core features accessible offline

## 🚢 Pre-Deployment Checklist

Before deploying to production:

- [ ] Generate production PNG icons (replace SVG)
- [ ] Test on real mobile devices
- [ ] Run Lighthouse audit (score 90+)
- [ ] Test on slow network (3G)
- [ ] Verify HTTPS enabled
- [ ] Configure proper cache headers
- [ ] Test service worker updates
- [ ] Monitor error logs
- [ ] Set up analytics

## 📱 Testing on Real Devices

### Android

```bash
# 1. Deploy to HTTPS server or use ngrok:
npx ngrok http 3000

# 2. Visit ngrok URL on Android device
# 3. Install PWA
# 4. Test offline functionality
```

### iOS

```bash
# Same as Android, but:
# - Manual install only (Share → Add to Home Screen)
# - Limited service worker features
# - Test thoroughly
```

## 🎯 Next Steps

After successful testing:

1. Deploy to production (HTTPS required)
2. Monitor Service Worker registration rate
3. Track offline usage analytics
4. Collect user feedback
5. Iterate on UX improvements

---

**Happy Testing! 🚀**
