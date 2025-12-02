# On-Site Worker — Product Requirements Document (PRD)

**Name:** On-Site Worker  
**Type:** Offline-first PWA for field workers (technicians, installers, service engineers)  
**Document Version:** v1.0  
**Product Owner / Tech Lead:** Miltiadis

---

## 1. General Product Information

### 1.1. Short Description

**On-Site Worker** is a mobile web application (PWA) that helps field workers:

- see their jobs/tasks for the day,
- fill in work reports,
- attach photos and materials used,
- work fully offline,
- automatically sync data when the network is available.

The app is designed primarily for smartphones, installed as a “native-like” app via PWA, and optimized for one-hand use.

---

## 2. Product Goals and Objectives

### 2.1. Business Goals

1. Reduce data loss related to jobs (lost paper forms, forgotten details/materials).  
2. Speed up document flow between technicians and the office (faster access to reports and photos).  
3. Decrease the number of errors caused by manual backdated input.  
4. Showcase a real “field service app” level product in the portfolio instead of a simple todo app.

### 2.2. User Goals

- The technician can work fully without internet connection.  
- The job report is filled quickly and easily at the time of doing the work.  
- The user does not need to think “what has already been sent and what hasn’t” — sync is automatic.

### 2.3. Non-Goals (Out of Scope for v1)

- Full web admin panel for office / dispatchers.  
- Complex role system (admin / foreman / office).  
- Geolocation, routing (maps, navigation).  
- Integration with external CRM/ERP systems.  
- Customer e-signature (signing with finger).  
- Push notifications.

---

## 3. Target Audience and Persona

### 3.1. Target Audience

- Small service companies (electricians, plumbers, installers, equipment maintenance).  
- Team size: ~3–20 technicians.  
- Technicians work “in the field”, often in areas with poor or unstable internet.

### 3.2. Main Persona

**Name:** Andrey, 32  
**Role:** installer / service technician  

**Context:**

- 4–7 visits per day.  
- Internet is unstable, especially in basements, construction sites, etc.  
- Dislikes paperwork, prefers to “tap quickly and forget about it”.

**Needs:**

- Simple mobile app on his phone.  
- Fast access to daily jobs.  
- Ability to record what was done and attach photos directly on-site.  
- Not having to think about internet connection and sync logic.

---

## 4. User Scenarios

### 4.1. Scenario #1: View Today’s Jobs List

1. Andrey opens the On-Site Worker app on his phone.  
2. He sees the list of today’s jobs with:
   - address,
   - customer name,
   - time/time window for the visit,
   - status.
3. He selects a job and navigates to its details.

**Goal:** understand what needs to be done today and where to go.

---

### 4.2. Scenario #2: Working on a Job Without Internet

1. Andrey arrives at the site and opens the app.  
2. Internet connection is lost or very weak.  
3. The app shows the cached list of jobs.  
4. Andrey opens the required job and sees the problem description.  
5. He performs the work.  
6. He goes to the report form:
   - describes what was done,
   - marks materials used,
   - takes and attaches before/after photos.
7. He taps “Save”.  
8. The app saves the report into local storage with status `pending`.

**Goal:** fill in the report immediately, without postponing it until the evening.

---

### 4.3. Scenario #3: Automatic Report Synchronization

1. After some time Andrey is again in an area with internet access (office, home, café).  
2. The app detects network availability.  
3. It sends all reports with `pending` status to the server (or mock API) in the background.  
4. On success:
   - the report is marked as `synced`,
   - the job status is updated to `completed`.
5. On failure:
   - the report is marked as `failed`,
   - the user sees an icon/message that some reports were not sent.

**Goal:** automatically deliver data to the system without additional manual actions for the technician.

---

### 4.4. Scenario #4: Sync Status Overview

1. Andrey opens the app.  
2. In the top bar or a dedicated widget he sees:
   - “Online / Offline” status,
   - “3 reports pending sync”.
3. He can open the “Sync” screen and see:
   - which reports are `pending`,
   - which are `failed` (with the option to retry).

**Goal:** transparency — the technician sees that everything (or almost everything) has been delivered.

---

## 5. User Stories (MVP)

### US-1. Jobs List

As a technician, I want to see my jobs for today so that I understand what I need to do and where.

### US-2. Job Details

As a technician, I want to open detailed information for a job so that I can see the address, problem description, and customer data.

### US-3. Start Job

As a technician, I want to mark a job as “in progress” so that the system reflects the current status.

### US-4. Finish Job and Report

As a technician, I want to fill in a report (description, materials, photos) so that the result of the work is documented.

### US-5. Offline Work

As a technician, I want to fill in and save reports without internet so that I can work in any conditions.

### US-6. Auto Sync

As a technician, I want my reports to be sent automatically when a network is available so that I don’t have to manage it manually.

### US-7. Connection & Sync Status

As a technician, I want to see whether I’m online or offline and how many reports are not yet sent, so that I’m sure the data is not lost.

---

## 6. Functional Requirements

### 6.1. Authentication (Simplified for MVP)

**v1 approach:**

- Screen for selecting a user/technician from a list (no real login/password).  
- Selected technician is stored locally (e.g. in `localStorage`).

**Requirements:**

- [FR-1] The user can select themselves from a list of technicians.  
- [FR-2] After selection, the user is automatically redirected to the jobs list.  
- [FR-3] On subsequent app launches, the last selected technician is used automatically.

---

### 6.2. Jobs List

**Features:**

- [FR-4] Display the list of jobs for the current technician for today.  
- [FR-5] For each job, show:
  - address,
  - customer name,
  - short title/description,
  - scheduled time,
  - status (`new`, `in_progress`, `completed`).
- [FR-6] Allow filtering:
  - “Today”,
  - “All active”,
  - “Completed”.
- [FR-7] Support offline mode (use cached data when no internet).

---

### 6.3. Job Details

**Features:**

- [FR-8] Display full information:
  - address (text),
  - customer (name, phone),
  - problem description,
  - planned time/time window,
  - current status.
- [FR-9] Buttons:
  - “Start job” → change status to `in_progress`,
  - “Complete job” → go to the report form.
- [FR-10] In offline mode the status is updated locally and synced later.

---

### 6.4. Job Report Form

**Fields:**

- [FR-11] Text field “What was done” (required).  
- [FR-12] Materials list (multi-select):
  - the materials catalog is loaded from the server and cached,
  - for each selected material, quantity is specified.
- [FR-13] Photos:
  - ability to add 1–5 photos,
  - preview photos,
  - delete before saving.

**Saving Logic:**

- [FR-14] When tapping “Save”:
  - if online:
    - send the report to the server,
    - on success — mark as `synced` and set job status to `completed`,
    - on error — save locally as `failed`;
  - if offline:
    - save the report locally with status `pending`.
- [FR-15] After successful save, show confirmation (toast/banner).

---

### 6.5. Offline-first and Local Storage

**Storage:** IndexedDB (via Dexie.js).

**Requirements:**

- [FR-16] Cache the jobs list for the selected technician.  
- [FR-17] Cache the materials catalog.  
- [FR-18] Store local reports with a `syncStatus` field: `pending`, `synced`, `failed`.  
- [FR-19] When there is no network, the app must:
  - not crash,
  - display data from cache,
  - allow creating new reports.

---

### 6.6. Server Synchronization

**Mechanics:**

- [FR-20] When a network is available, the app periodically attempts to send all `pending` and `failed` reports.  
- [FR-21] On successful sending:
  - `syncStatus` → `synced`,
  - related job → `completed` (if this is a completion report).
- [FR-22] On error:
  - `syncStatus` → `failed`,
  - the report remains in the queue.

**UI:**

- [FR-23] Icon/indicator with the number of unsent reports.  
- [FR-24] Separate screen or modal “Sync”, where the user can:
  - see the `pending` and `failed` reports,
  - trigger a manual retry.

---

### 6.7. PWA and Installation

**Requirements:**

- [FR-25] The app must have a `manifest.json` with:
  - name,
  - description,
  - icons in different sizes.
- [FR-26] A Service Worker must be configured:
  - caching of basic static assets,
  - caching API requests for jobs and materials (strategy to be detailed in NFR).
- [FR-27] The app must be installable as a PWA:
  - icon on the home screen,
  - splash-screen on launch.

---

## 7. Non-Functional Requirements (NFR)

### 7.1. Performance

- [NFR-1] Time to first display of the jobs list (with cache) — ≤ 1 second.  
- [NFR-2] UI must remain responsive with up to 200 jobs.  
- [NFR-3] IndexedDB operations must not freeze the UI (use async APIs).

### 7.2. Reliability

- [NFR-4] The app must not break when the network is lost, it should only show clear messages if needed.  
- [NFR-5] Local report data must not be lost on app restart.

### 7.3. Security

- [NFR-6] Local data is stored on the user’s device, avoiding sensitive personal data (minimize PII in v1).  
- [NFR-7] The architecture must allow adding token-based authentication for real backend integration in the future (out of scope for v1).

### 7.4. UX / UI

- [NFR-8] Interface is mobile-first and optimized for smartphones.  
- [NFR-9] All main actions must be accessible in 2–3 taps.  
- [NFR-10] Clear visual indicators for:
  - online / offline,
  - job status,
  - report sync status.

---

## 8. Data and Domain Model

### 8.1. Main Entities

#### Job

```ts
Job {
  id: string;
  title: string;
  description: string;
  address: string;
  customerName: string;
  customerPhone?: string;
  scheduledAt: string; // ISO
  status: 'new' | 'in_progress' | 'completed';
  masterId: string;
}
```
#### Report
```ts
Report {
  id: string;
  jobId: string;
  masterId: string;
  createdAt: string; // ISO
  description: string;
  materialsUsed: {
    materialId: string;
    quantity: number;
  }[];
  photos: string[]; // links or local URI/base64 until sync
  syncStatus: 'pending' | 'synced' | 'failed';
  retryCount: number; // for exponential backoff in sync retry logic
  updatedAt: number; // timestamp for conflict resolution
}
```
#### Material
```ts
Material {
  id: string;
  name: string;
  unit: string; // 'pcs', 'm', 'kg', ...
}
```
#### Master
```ts
Master {
  id: string;
  name: string;
}
```
## 9. API (interaction logic, can be mock)

**For the MVP it is acceptable to use:**

- mock API (JSON-server / static JSON), or
- simple REST backend.

**Example endpoints:**
- GET /`masters` — list of masters.
- GET /`jobs?masterId=:id` — list of jobs for the master.
- GET /`materials` — materials catalog.
- POST /`reports` — create a report.
- PATCH /`jobs/:id` — update the job status (optional, can be integrated into POST /`reports`).

## 10. Architectural Decisions (High-Level)

**Frontend:**
- React 18+ with TypeScript 5+
- Next.js 14+ (App Router)

**State Management:**
- Server state: TanStack Query v5 (React Query)
- Client/UI state: Zustand 4+

**Styling:**
- Tailwind CSS 3+
- shadcn/ui components

**Forms & Validation:**
- React Hook Form 7+
- Zod 3+ schema validation

**Offline Layer:**
- IndexedDB via Dexie.js 3+
- Custom sync orchestrator in `lib/offline/sync.ts`

**API Communication:**
- Axios 1+ with interceptors

**PWA:**
- @ducanh2912/next-pwa for Service Worker
- Web App Manifest

**Development Tools:**
- ESLint, Prettier, TypeScript
- Husky for git hooks

The detailed architecture with rationale and code examples is documented in `docs/ARCHITECTURE.md`.

## 11. Success Metrics

**From the perspective of the real product (although this is currently a pet project):**
- Average time to fill in the report: < 2 minutes.
- Percentage of successfully synchronized reports: > 95%.
- Number of actions (taps) from opening the job to saving the report: ≤ 5–7.
- Stable offline operation (no crashes, no loss of local data).

**From a portfolio perspective:**
- Repository with:
  - clear README (product description, screenshots, demo),
  - “Product Story / PRD” section,
  - clean, well-structured architecture.
- Deployment (Vercel/Netlify) + demo data.

## 12. Risks and Constraints

- Risk: Complexity of offline-first logic → can get stuck on synchronization details.
**Mitigate**: limit the number of entities and scenarios in MVP.
- Risk: Working with photos (sizes/formats/storage).
**Mitigate**: in v1 you can limit yourself to storing links/local URI and mock-sending.
- Risk: Performance with a large number of jobs / reports.
**Mitigate**: in v1 work with a limited set (e.g., up to 50 jobs).

## 13. Roadmap (MVP, High-Level)

**Milestone 1: Core Functionality (2–3 weeks)**
- Technician selection (simple auth).
- Jobs list (online + cache).
- Job details.
- Report form without photos (text + materials).
- Offline report storage + basic sync.
- PWA manifest + basic service worker.

**Milestone 2: UX & Extended Functionality (1–2 weeks)**
- Photos in reports.
- Sync screen/widget.
- Improved online/offline indicator.
- Polished UI (responsive, UX improvements, skeletons).
- README + screenshots + demo.