# Layout Components Implementation

## Overview

Successfully implemented layout components that provide the app structure with header, navigation, and auto-sync functionality.

## ✅ Components Implemented

### 1. AppHeader (`components/layout/AppHeader.tsx`)

**Purpose:** Top header bar with app branding and status indicators.

**Features:**
- ✅ App logo and title
- ✅ Current master name display
- ✅ Online status indicator (compact)
- ✅ Sync status widget (compact)
- ✅ Sticky positioning (always visible on scroll)
- ✅ Optional show/hide for status indicators

**API:**
```typescript
<AppHeader
  showSync={true}      // Optional, default: true
  showOnline={true}    // Optional, default: true
/>
```

**Layout:**
```
┌────────────────────────────────────────┐
│ [Logo] On-Site Worker    [●] [↻] [9+] │
│        Master Name                      │
└────────────────────────────────────────┘
```

**Visual Elements:**
- **Left Side:**
  - Blue circular logo with user icon
  - App title "On-Site Worker"
  - Current master name (if logged in)

- **Right Side:**
  - OnlineIndicator (compact - just pulsing dot)
  - SyncStatusWidget (compact - pending count badge + sync button)

**Styling:**
- Sticky header (z-index: 50)
- White background with bottom border
- Height: 64px (h-16)
- Container with responsive padding

---

### 2. AppNav (`components/layout/AppNav.tsx`)

**Purpose:** Bottom navigation bar for main app sections.

**Features:**
- ✅ Bottom navigation (mobile-friendly)
- ✅ Active route highlighting
- ✅ Badge for pending sync items
- ✅ Smooth transitions
- ✅ Responsive icons and labels
- ✅ Next.js Link integration
- ✅ usePathname for active state

**API:**
```typescript
<AppNav />
```

**Navigation Items:**

1. **Заявки** (`/jobs`)
   - Document icon
   - Active when on /jobs or /jobs/*

2. **Синхр.** (`/sync`)
   - Sync icon with rotating arrows
   - Badge shows pending reports count
   - Active when on /sync or /sync/*

3. **Профиль** (`/profile`)
   - User icon
   - Active when on /profile or /profile/*

**Layout:**
```
┌────────────────────────────────────────┐
│  [📄]      [↻]⁹⁺     [👤]              │
│ Заявки    Синхр.    Профиль            │
└────────────────────────────────────────┘
```

**Active State:**
- Active tab: Blue color (text-blue-600)
- Inactive tabs: Gray color (text-gray-600)
- Hover: Darker gray (text-gray-900)

**Badge Logic:**
- Shows pending count from `useSyncStatus`
- Displays "9+" if count > 9
- Red badge (destructive variant)
- Positioned top-right of icon

**Styling:**
- Fixed bottom position (z-index: 50)
- White background with top border
- Equal width tabs (flex-1)
- Centered content

---

### 3. AppLayout (`components/layout/AppLayout.tsx`)

**Purpose:** Main layout wrapper that combines header, nav, and content.

**Features:**
- ✅ Combines AppHeader and AppNav
- ✅ Auto-sync functionality (useAutoSync)
- ✅ Periodic sync (useSyncInterval)
- ✅ Toaster integration for notifications
- ✅ Responsive padding for header/nav
- ✅ Optional show/hide for header/nav
- ✅ Configurable sync settings

**API:**
```typescript
<AppLayout
  showHeader={true}           // Optional, default: true
  showNav={true}              // Optional, default: true
  enableAutoSync={true}       // Optional, default: true
  syncInterval={5 * 60 * 1000} // Optional, default: 5 minutes
>
  {children}
</AppLayout>
```

**Layout Structure:**
```
┌────────────────────────────────────────┐
│           AppHeader (sticky)           │
├────────────────────────────────────────┤
│                                        │
│           Main Content Area            │
│         (flex-1, scrollable)           │
│                                        │
├────────────────────────────────────────┤
│           AppNav (fixed)               │
└────────────────────────────────────────┘
```

**Auto-Sync Features:**
- **Auto-sync on reconnect:** Automatically syncs pending reports when network is restored
- **Periodic sync:** Syncs every N minutes (configurable, default: 5 minutes)
- **Toast notifications:** Shows sync status via Toaster component

**Content Area:**
- Flex-1 for full height
- Container with responsive padding
- Padding top: 0 (header is sticky, no overlap)
- Padding bottom: 80px (pb-20) when nav is shown
- Background: Gray-50 (bg-gray-50)

**Props Details:**

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `children` | ReactNode | Required | Page content |
| `showHeader` | boolean | true | Show/hide header |
| `showNav` | boolean | true | Show/hide navigation |
| `enableAutoSync` | boolean | true | Enable auto-sync features |
| `syncInterval` | number | 300000 (5min) | Sync interval in milliseconds |

---

## 📁 File Structure

```
src/components/layout/
├── AppHeader.tsx      # Top header with logo and status
├── AppNav.tsx         # Bottom navigation bar
├── AppLayout.tsx      # Main layout wrapper
└── index.ts           # Barrel export
```

---

## 🎯 Usage Examples

### Example 1: Standard Page Layout

```typescript
// app/jobs/page.tsx
import { AppLayout } from '@/components/layout';
import { JobList } from '@/components/jobs/JobList';

export default function JobsPage() {
  return (
    <AppLayout>
      <h1 className="text-2xl font-bold mb-4">Мои заявки</h1>
      <JobList filter="all" />
    </AppLayout>
  );
}
```

### Example 2: Page Without Navigation

```typescript
// app/login/page.tsx
import { AppLayout } from '@/components/layout';
import { LoginForm } from '@/components/auth/LoginForm';

export default function LoginPage() {
  return (
    <AppLayout showNav={false}>
      <LoginForm />
    </AppLayout>
  );
}
```

### Example 3: Landing Page (No Header/Nav)

```typescript
// app/page.tsx
import { AppLayout } from '@/components/layout';
import { LandingContent } from '@/components/landing/LandingContent';

export default function LandingPage() {
  return (
    <AppLayout showHeader={false} showNav={false} enableAutoSync={false}>
      <LandingContent />
    </AppLayout>
  );
}
```

### Example 4: Custom Sync Interval

```typescript
// app/sync/page.tsx
import { AppLayout } from '@/components/layout';
import { SyncQueue } from '@/components/sync/SyncQueue';

export default function SyncPage() {
  return (
    <AppLayout syncInterval={2 * 60 * 1000}> {/* Sync every 2 minutes */}
      <SyncQueue />
    </AppLayout>
  );
}
```

### Example 5: Root Layout Integration

```typescript
// app/layout.tsx
import { QueryProvider } from '@/components/providers';
import { AppLayout } from '@/components/layout';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body>
        <QueryProvider>
          <AppLayout>
            {children}
          </AppLayout>
        </QueryProvider>
      </body>
    </html>
  );
}
```

---

## 🎨 Responsive Design

### Mobile First
All layout components are designed mobile-first:
- Bottom navigation for easy thumb access
- Compact header to maximize content space
- Touch-friendly tap targets (minimum 44px)

### Desktop Considerations
While optimized for mobile, the layout adapts well to larger screens:
- Container with max-width keeps content readable
- Navigation remains bottom-aligned (consistent UX)
- Header scales with container

### Safe Areas
- iOS notch/Dynamic Island handled by Next.js viewport
- Bottom navigation accounts for home indicator
- Padding ensures no content hidden behind system UI

---

## 🔧 Integration with Hooks

### AppHeader Integration:
- `useAuthStore` - Get current master info
- `useOnlineStatus` (via OnlineIndicator) - Network status
- `useSyncStatus` (via SyncStatusWidget) - Sync state

### AppNav Integration:
- `usePathname` - Active route detection
- `useSyncStatus` - Pending count badge

### AppLayout Integration:
- `useAutoSync` - Auto-sync on reconnect
- `useSyncInterval` - Periodic background sync
- `useUIStore` (via Toaster) - Toast notifications

---

## 💡 Design Decisions

### Why Bottom Navigation?
1. **Mobile-Friendly:** Easier to reach with thumbs on large phones
2. **PWA Standard:** Common pattern in mobile PWAs
3. **Fixed Position:** Always accessible, no scrolling needed
4. **Clear Hierarchy:** Primary navigation always visible

### Why Sticky Header?
1. **Branding:** App identity always visible
2. **Status:** Online/sync status always accessible
3. **Context:** User knows where they are (master name)
4. **Modern:** Standard in mobile apps

### Why Auto-Sync in Layout?
1. **Centralized:** One place to configure sync behavior
2. **Automatic:** Developers don't need to remember to add it
3. **Consistent:** All pages get same sync behavior
4. **Performance:** Single instance of hooks

---

## 🎯 Accessibility

### Keyboard Navigation
- All navigation items are focusable
- Tab order: Header → Content → Navigation
- Enter/Space to activate nav items

### Screen Readers
- Semantic HTML (nav, header, main)
- ARIA labels on icons
- Badge counts announced
- Active state communicated

### Color Contrast
- Blue (#3B82F6) on white meets WCAG AA
- Gray text meets minimum contrast
- Active state clearly distinguishable

---

## 🚀 Performance

### Optimization Strategies:
1. **Sticky Header:** Uses CSS position:sticky (no JS)
2. **Lazy Sync:** Auto-sync only when enabled
3. **Memoization:** Components use React.memo where needed
4. **Efficient Hooks:** Hooks only called when props require

### Bundle Size:
- Minimal external dependencies
- Radix UI icons replaced with inline SVG
- No heavy libraries

---

## 📊 Component Dependencies

```
AppLayout
  ├─→ AppHeader
  │    ├─→ useAuthStore
  │    ├─→ OnlineIndicator
  │    │    └─→ useOnlineStatus
  │    └─→ SyncStatusWidget
  │         ├─→ useSync
  │         ├─→ useSyncStatus
  │         └─→ useOnlineStatus
  │
  ├─→ AppNav
  │    ├─→ usePathname (Next.js)
  │    └─→ useSyncStatus
  │
  ├─→ Toaster
  │    └─→ useUIStore
  │
  ├─→ useAutoSync
  └─→ useSyncInterval
```

---

## 🎨 Theming

### Current Theme:
- **Primary:** Blue-600 (#2563EB)
- **Background:** White / Gray-50
- **Border:** Gray-200
- **Text:** Gray-900 / Gray-600 / Gray-500

### Customization:
To customize theme, update Tailwind classes in components:
```typescript
// Change primary color from blue to purple:
'text-blue-600' → 'text-purple-600'
'bg-blue-600' → 'bg-purple-600'
```

---

## 🧪 Testing Considerations

### Unit Tests:
```typescript
// Test active state
it('highlights active nav item', () => {
  mockUsePathname.mockReturnValue('/jobs');
  const { getByText } = render(<AppNav />);
  expect(getByText('Заявки')).toHaveClass('text-blue-600');
});

// Test badge visibility
it('shows badge when pending count > 0', () => {
  mockUseSyncStatus.mockReturnValue({ pendingCount: 5 });
  const { getByText } = render(<AppNav />);
  expect(getByText('5')).toBeInTheDocument();
});
```

### Integration Tests:
- Test navigation flow between pages
- Test auto-sync triggers
- Test toast notifications

### E2E Tests:
- Test full user journey with layout
- Test offline/online transitions
- Test sync status updates

---

## ✅ Status

**Implementation Status:** ✅ Complete
**TypeScript Check:** ✅ Passing
**Components Count:** 3 layout components
**Hook Integration:** ✅ Complete
**Responsive Design:** ✅ Mobile-first
**Documentation:** ✅ Complete
**Ready for Use:** ✅ Yes

---

## 🚀 Next Steps

Layout components are ready for:
1. **Page Implementation:** Create pages using AppLayout wrapper
2. **Root Layout:** Integrate AppLayout in app/layout.tsx
3. **Authentication:** Add protected routes logic
4. **PWA Manifest:** Configure for mobile PWA
5. **Theme Toggle:** Add dark mode support (optional)

---

## 📚 Related Documentation

- `UI_COMPONENTS.md` - Base UI components
- `FEATURE_COMPONENTS.md` - Feature components (Jobs, Reports, Sync)
- `HOOKS_IMPLEMENTATION.md` - Custom hooks
- `QUICK_START_HOOKS.md` - Quick start guide
