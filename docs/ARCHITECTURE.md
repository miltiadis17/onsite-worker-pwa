# Architecture — On-Site Worker PWA

This document describes the technical architecture of the On-Site Worker application - an offline-first Progressive Web App for field technicians.

---

## Stack

### Frontend
- **React** (v18+) with **TypeScript** - UI library and type safety
- **Next.js** (App Router) - React framework with SSR/SSG capabilities, routing, and optimizations
- **React Query** (TanStack Query) - Server state management, caching, and data synchronization
- **Zustand** or **React Context** - UI state management (online/offline status, local UI state)

### Styling
- **Tailwind CSS** or **CSS Modules** - Utility-first styling, mobile-first responsive design

### Data & Offline
- **IndexedDB** - Client-side database for offline data persistence
- **Dexie.js** or **LocalForage** - IndexedDB wrapper for easier async operations
- Custom sync layer in `lib/offline/` - Manages sync queue and conflict resolution

### PWA
- **Service Worker** - Asset caching, offline functionality
- **Manifest.json** - App metadata, installation configuration
- **next-pwa** (optional) - Next.js PWA plugin

### API Communication
- **Fetch API** or **Axios** - HTTP client
- REST API endpoints (mock or real backend)

### Development Tools
- **ESLint** - Code linting
- **Prettier** - Code formatting
- **TypeScript** - Static type checking

---

## Folders

```
onsite-worker-pwa/
├── public/                      # Static assets
│   ├── icons/                   # PWA icons (various sizes)
│   └── manifest.json            # PWA manifest
│
├── src/
│   ├── app/                     # Next.js App Router pages
│   │   ├── layout.tsx           # Root layout
│   │   ├── page.tsx             # Home/Landing page
│   │   ├── jobs/                # Jobs list and details
│   │   │   ├── page.tsx         # Jobs list
│   │   │   └── [id]/            # Job details & report form
│   │   │       └── page.tsx
│   │   ├── sync/                # Sync status screen
│   │   │   └── page.tsx
│   │   └── auth/                # Technician selection
│   │       └── page.tsx
│   │
│   ├── components/              # React components
│   │   ├── ui/                  # Generic UI components (Button, Input, Card, etc.)
│   │   ├── jobs/                # Job-specific components (JobCard, JobList, etc.)
│   │   ├── reports/             # Report form components
│   │   ├── sync/                # Sync status indicators, widgets
│   │   └── layout/              # Layout components (Header, NavBar, etc.)
│   │
│   ├── lib/                     # Core business logic
│   │   ├── offline/             # Offline-first logic
│   │   │   ├── db.ts            # IndexedDB schema & initialization (Dexie/LocalForage)
│   │   │   ├── jobs.ts          # Jobs caching and retrieval
│   │   │   ├── reports.ts       # Local report storage
│   │   │   ├── materials.ts     # Materials catalog cache
│   │   │   └── sync.ts          # Sync queue manager
│   │   ├── api/                 # API client functions
│   │   │   ├── client.ts        # HTTP client configuration
│   │   │   ├── jobs.ts          # Jobs API calls
│   │   │   ├── reports.ts       # Reports API calls
│   │   │   └── materials.ts     # Materials API calls
│   │   └── utils/               # Utility functions
│   │       ├── date.ts          # Date formatting
│   │       └── validation.ts    # Form validation helpers
│   │
│   ├── hooks/                   # Custom React hooks
│   │   ├── useOnlineStatus.ts   # Online/offline detection
│   │   ├── useJobs.ts           # Jobs data management
│   │   ├── useReports.ts        # Reports management
│   │   └── useSync.ts           # Sync status and triggers
│   │
│   ├── store/                   # State management (Zustand or Context)
│   │   ├── authStore.ts         # Current technician/user
│   │   ├── syncStore.ts         # Sync status, pending count
│   │   └── uiStore.ts           # UI state (modals, toasts, etc.)
│   │
│   ├── types/                   # TypeScript type definitions
│   │   ├── job.ts               # Job entity types
│   │   ├── report.ts            # Report entity types
│   │   ├── material.ts          # Material entity types
│   │   └── master.ts            # Master/Technician entity types
│   │
│   └── styles/                  # Global styles (if not using Tailwind)
│       └── globals.css
│
├── docs/                        # Documentation
│   ├── PRD-onsite-worker.md     # Product Requirements Document
│   └── ARCHITECTURE.md          # This file
│
└── package.json
```

---

## Data Flow

### 1. Initial Load & Caching

```
User Opens App
    ↓
[Check Online Status]
    ↓
    ├─→ ONLINE
    │   ↓
    │   [Fetch Jobs from API] ──→ [Cache in IndexedDB]
    │   [Fetch Materials] ────→ [Cache in IndexedDB]
    │   ↓
    │   [Display Data from Cache]
    │
    └─→ OFFLINE
        ↓
        [Load Jobs from IndexedDB Cache]
        [Load Materials from IndexedDB Cache]
        ↓
        [Display Cached Data]
```

### 2. Creating a Report (Offline-First)

```
User Fills Report Form
    ↓
User Clicks "Save"
    ↓
[Validate Form Data]
    ↓
[Save Report to IndexedDB]
    status: 'pending'
    ↓
[Update Job Status Locally]
    status: 'completed'
    ↓
[Check Online Status]
    ↓
    ├─→ ONLINE
    │   ↓
    │   [Send Report to API]
    │   ↓
    │   ├─→ SUCCESS
    │   │   ↓
    │   │   [Update Report Status: 'synced']
    │   │   [Update Job on Server]
    │   │   [Show Success Toast]
    │   │
    │   └─→ ERROR
    │       ↓
    │       [Update Report Status: 'failed']
    │       [Keep in Sync Queue]
    │       [Show Warning]
    │
    └─→ OFFLINE
        ↓
        [Report Stays 'pending']
        [Add to Sync Queue]
        [Show "Will sync when online" message]
```

### 3. Background Synchronization

```
[Network Status Changes to Online]
    ↓
[Trigger Sync Process]
    ↓
[Query IndexedDB for Reports with status: 'pending' or 'failed']
    ↓
[For Each Report]:
    ↓
    [Send to API]
    ↓
    ├─→ SUCCESS
    │   ↓
    │   [Update Report Status: 'synced']
    │   [Update Job Status on Server]
    │   [Remove from Sync Queue]
    │
    └─→ ERROR
        ↓
        [Update Report Status: 'failed']
        [Keep in Queue for Retry]
        [Increment Retry Count]
        ↓
        [Update Sync Status Indicator]
```

### 4. Data Layers

```
┌─────────────────────────────────────────────┐
│            UI Components (React)            │
│  (JobsList, JobDetails, ReportForm, etc.)   │
└─────────────────┬───────────────────────────┘
                  │
        ┌─────────┴─────────┐
        ↓                   ↓
┌───────────────┐   ┌──────────────┐
│  React Query  │   │   Zustand    │
│ (Server State)│   │  (UI State)  │
└───────┬───────┘   └──────────────┘
        │
        ↓
┌─────────────────────────────────────┐
│        lib/offline/sync.ts          │
│     (Sync Orchestration Layer)      │
└─────────┬───────────────────────────┘
          │
    ┌─────┴─────┐
    ↓           ↓
┌────────┐  ┌──────────────┐
│ API    │  │  IndexedDB   │
│ Client │  │   (Dexie)    │
└───┬────┘  └──────┬───────┘
    │              │
    ↓              ↓
[Server]      [Local Storage]
```

### 5. Key Data Flow Principles

1. **Read Path**: Always read from IndexedDB cache first, then fetch from API if online
2. **Write Path**: Always write to IndexedDB immediately, then sync to API when online
3. **Sync Status**: Track all changes with `syncStatus` field (`pending`, `synced`, `failed`)
4. **Conflict Resolution**: Last-write-wins (v1), server always authoritative on read
5. **Cache Invalidation**: Refresh cache on successful sync or manual pull-to-refresh

---

## Next Steps

- Define detailed Service Worker caching strategies
- Document API contract and mock data structure
- Add component interaction diagrams
- Define error handling and retry policies
- Document photo storage and compression strategy
