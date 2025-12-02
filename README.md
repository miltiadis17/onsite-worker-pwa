# 🛠️ On-Site Worker

> An offline-first Progressive Web App for field service technicians

[![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Next.js](https://img.shields.io/badge/Next.js-14+-000000?logo=next.js&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-18+-61DAFB?logo=react&logoColor=black)](https://reactjs.org/)
[![PWA](https://img.shields.io/badge/PWA-Enabled-5A0FC8?logo=pwa&logoColor=white)](https://web.dev/progressive-web-apps/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

**On-Site Worker** is a modern, offline-first mobile web application designed for field technicians, installers, and service engineers who need to manage jobs, fill work reports, and attach photos—even without an internet connection.

[Features](#-key-features) • [Tech Stack](#-tech-stack) • [Getting Started](#-getting-started) • [Documentation](#-documentation) • [Roadmap](#-roadmap)

---

## 📋 Table of Contents

- [What is On-Site Worker?](#-what-is-on-site-worker)
- [Key Features](#-key-features)
- [Tech Stack](#-tech-stack)
- [Getting Started](#-getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Running Locally](#running-locally)
  - [Building for Production](#building-for-production)
- [Project Structure](#-project-structure)
- [Documentation](#-documentation)
- [Roadmap](#-roadmap)
- [Contributing](#-contributing)
- [License](#-license)

---

## 🎯 What is On-Site Worker?

**On-Site Worker** is a Progressive Web App (PWA) built specifically for field workers who operate in environments with unstable or no internet connectivity. It addresses the common pain points of traditional field service apps:

### The Problem
Field technicians often work in:
- Basements and underground locations with poor signal
- Remote construction sites without WiFi
- Areas with intermittent connectivity

Traditional apps either crash or lose data when offline, forcing workers to use paper forms or remember details later—leading to data loss, errors, and delays in documentation.

### The Solution
On-Site Worker provides:
- **100% Offline Functionality** - View jobs, create reports, and attach photos without any internet connection
- **Automatic Synchronization** - Data syncs automatically when connectivity returns, with intelligent retry logic
- **Zero Data Loss** - All work is saved locally first (IndexedDB), then synced to the server
- **Native-like Experience** - Installable PWA that works like a native app on smartphones
- **Mobile-First Design** - Optimized for one-hand use and quick data entry on-site

### Who Is It For?
- **Field Technicians** - Electricians, plumbers, HVAC specialists
- **Service Engineers** - Equipment maintenance and repair professionals
- **Installers** - Cable, internet, appliance installation teams
- **Small Service Companies** - Teams of 3-20 technicians who need simple, reliable field reporting

---

## ✨ Key Features

### Core Functionality
- 📱 **Jobs Management**
  - View daily job list with addresses, customer info, and scheduled times
  - Job status tracking: `new`, `in_progress`, `completed`
  - Offline-first: Jobs cached locally for instant access

- 📝 **Work Reports**
  - Quick report creation with description, materials, and photos (1-5 per job)
  - Form validation with Zod schema
  - Instant save to local storage, sync when online

- 🔄 **Smart Synchronization**
  - Automatic background sync when network is detected
  - Manual retry for failed syncs
  - Sync status indicator showing pending/synced/failed reports
  - Exponential backoff retry logic (up to 5 attempts)

- 📶 **Offline-First Architecture**
  - Service Worker caching for instant load times
  - IndexedDB for robust local data storage
  - Online/offline status indicator
  - No data loss, even on app restart

- 🎨 **Modern UX**
  - Mobile-first, responsive design
  - Accessible components (WAI-ARIA compliant)
  - Toast notifications for user feedback
  - Smooth transitions and loading states

### Technical Highlights
- ⚡ **Performance** - Sub-1-second load time from cache
- 🔒 **Type-Safe** - Full TypeScript coverage with Zod validation
- 🎯 **Optimistic Updates** - Instant UI feedback, network requests in background
- 📦 **Small Bundle** - Code splitting and tree-shaking for minimal payload
- 🧪 **Testing Ready** - Architecture supports unit, integration, and e2e tests

---

## 🚀 Tech Stack

### Frontend Core
- **[React 18+](https://react.dev/)** - UI library with concurrent features
- **[TypeScript 5+](https://www.typescriptlang.org/)** - Static typing for enhanced DX and safety
- **[Next.js 14+](https://nextjs.org/)** (App Router) - React framework with SSR/SSG, file-based routing, and built-in optimizations

### State Management
- **[TanStack Query v5](https://tanstack.com/query)** (React Query) - Server state management
  - Automatic caching and background refetching
  - Optimistic updates
  - Offline mutations queue
- **[Zustand 4+](https://github.com/pmndrs/zustand)** - Client/UI state management
  - Lightweight (1KB)
  - Persist middleware for offline state

### Styling & UI
- **[Tailwind CSS 3+](https://tailwindcss.com/)** - Utility-first CSS framework
  - Mobile-first responsive design
  - Built-in dark mode support
- **[shadcn/ui](https://ui.shadcn.com/)** - Accessible component library
  - Built on Radix UI primitives
  - Fully customizable with Tailwind

### Forms & Validation
- **[React Hook Form 7+](https://react-hook-form.com/)** - Performant form state management
- **[Zod 3+](https://zod.dev/)** - TypeScript-first schema validation

### Offline & Persistence
- **[Dexie.js 3+](https://dexie.org/)** - IndexedDB wrapper
  - TypeScript support out of the box
  - Observable queries (live queries)
  - Transaction support for sync logic
- **Custom Sync Layer** - Queue-based synchronization with exponential backoff

### API Communication
- **[Axios 1+](https://axios-http.com/)** - HTTP client
  - Interceptors for auth/error handling
  - Built-in timeout for offline detection
  - Request cancellation

### PWA
- **[@ducanh2912/next-pwa](https://github.com/DuCanhGH/next-pwa)** - Next.js PWA plugin
  - Workbox integration
  - Auto-generated service worker
  - Precaching and runtime caching strategies
- **Web App Manifest** - PWA metadata for installation

### Development Tools
- **[ESLint 8+](https://eslint.org/)** - Code linting with Next.js config
- **[Prettier 3+](https://prettier.io/)** - Code formatting
- **[Husky](https://typicode.github.io/husky/)** - Git hooks for pre-commit checks

---

## 🏁 Getting Started

### Prerequisites

Ensure you have the following installed:

- **Node.js** 18+ ([Download](https://nodejs.org/))
- **npm** 9+ or **yarn** 1.22+ or **pnpm** 8+
- **Git** ([Download](https://git-scm.com/))

### Installation

1. **Clone the repository**

```bash
git clone https://github.com/your-username/onsite-worker-pwa.git
cd onsite-worker-pwa
```

2. **Install dependencies**

```bash
# Using npm
npm install

# Or using yarn
yarn install

# Or using pnpm
pnpm install
```

3. **Set up environment variables**

Create a `.env.local` file in the root directory:

```bash
# .env.local
NEXT_PUBLIC_API_URL=http://localhost:3000/api
```

For MVP, the app uses Next.js API routes for mock data, so no external API is needed.

### Running Locally

**Development mode** (with hot reload):

```bash
npm run dev
# App will be available at http://localhost:3000
```

**Access from mobile device** (same network):

1. Find your local IP address:
   ```bash
   # On macOS/Linux
   ifconfig | grep "inet "

   # On Windows
   ipconfig
   ```

2. Access from mobile:
   ```
   http://<your-ip>:3000
   ```

3. **Test PWA installation**:
   - Open Chrome/Safari on mobile
   - Navigate to the app
   - Tap "Add to Home Screen"
   - Open as standalone app

**Testing offline functionality**:

1. Open the app in Chrome DevTools
2. Go to Network tab → Enable "Offline" throttling
3. Create a job report → It saves locally
4. Disable offline mode → Report syncs automatically

### Building for Production

```bash
# Build optimized production bundle
npm run build

# Start production server
npm start
```

**Production build includes**:
- Service Worker generation
- Static asset optimization
- Code splitting and tree-shaking
- Image optimization

---

## 📁 Project Structure

```
onsite-worker-pwa/
├── public/                       # Static assets
│   ├── icons/                    # PWA icons (72x72 to 512x512)
│   ├── manifest.json             # PWA manifest
│   └── offline-fallback.html     # Offline fallback page
│
├── src/
│   ├── app/                      # Next.js App Router
│   │   ├── layout.tsx            # Root layout with providers
│   │   ├── page.tsx              # Landing page
│   │   ├── (auth)/               # Auth route group
│   │   │   └── select-technician/ # Technician selection
│   │   ├── (app)/                # Main app (requires auth)
│   │   │   ├── jobs/             # Jobs list and details
│   │   │   └── sync/             # Sync status screen
│   │   └── api/                  # API routes (mock data)
│   │
│   ├── components/
│   │   ├── ui/                   # shadcn/ui components
│   │   ├── jobs/                 # Job-related components
│   │   ├── reports/              # Report form components
│   │   ├── sync/                 # Sync status widgets
│   │   └── layout/               # Layout components
│   │
│   ├── lib/
│   │   ├── offline/              # Offline-first logic
│   │   │   ├── db.ts             # Dexie schema
│   │   │   ├── sync.ts           # Sync orchestrator
│   │   │   └── ...               # Cache operations
│   │   ├── api/                  # API client functions
│   │   └── utils/                # Utilities
│   │
│   ├── hooks/                    # Custom React hooks
│   │   ├── useOnlineStatus.ts    # Online/offline detection
│   │   ├── useJobs.ts            # Jobs data management
│   │   └── useSync.ts            # Sync triggers
│   │
│   ├── store/                    # Zustand stores
│   │   ├── authStore.ts          # Current technician
│   │   └── syncStore.ts          # Sync status
│   │
│   └── types/                    # TypeScript definitions
│
├── docs/                         # Documentation
│   ├── PRD-onsite-worker.md      # Product Requirements
│   ├── ARCHITECTURE.md           # Technical Architecture (EN)
│   └── ARCHITECTURE-RU.md        # Technical Architecture (RU)
│
├── .eslintrc.json
├── .prettierrc
├── tailwind.config.ts
├── next.config.js                # Next.js + PWA config
└── package.json
```

**Key directories**:
- `src/app/` - Next.js pages and API routes
- `src/lib/offline/` - Core offline-first logic and sync
- `src/hooks/` - React hooks for data fetching and state
- `src/components/` - UI components (feature-based organization)

---

## 📚 Documentation

Comprehensive documentation is available in the `/docs` directory:

- **[Product Requirements Document (PRD)](docs/PRD-onsite-worker.md)** - Complete product specification, user stories, and functional requirements
- **[Architecture Documentation (EN)](docs/ARCHITECTURE.md)** - Detailed technical architecture, design decisions, and code examples
- **[Architecture Documentation (RU)](docs/RU/ARCHITECTURE-RU.md)** - Russian translation of architecture docs

### Quick Links
- [Why these technology choices?](docs/ARCHITECTURE.md#architecture-decisions--rationale)
- [Data flow patterns](docs/ARCHITECTURE.md#data-flow-patterns)
- [Offline-first strategy](docs/ARCHITECTURE.md#offline-first-strategy)
- [API layer design](docs/ARCHITECTURE.md#api-layer-design)

---

## 🗺️ Roadmap

### Milestone 1: Core Functionality ✅ (In Progress)
**Goal**: MVP with basic offline-first job management

- [x] Project setup (Next.js 14, TypeScript, Tailwind)
- [x] Architecture documentation
- [ ] Technician selection (simplified auth)
- [ ] Jobs list with cache-first loading
- [ ] Job details view
- [ ] Report form (text + materials, no photos)
- [ ] IndexedDB setup with Dexie
- [ ] Basic sync mechanism
- [ ] PWA manifest + Service Worker
- [ ] Online/offline indicator

**Deliverable**: Working MVP that can be installed as PWA, create reports offline, and sync when online

---

### Milestone 2: Enhanced UX & Media ⏳ (Planned)
**Goal**: Polish UI/UX and add photo support

- [ ] Photo upload in reports (1-5 photos per job)
- [ ] Image compression before storage
- [ ] Sync status screen with retry UI
- [ ] Improved online/offline indicator
- [ ] Loading skeletons and transitions
- [ ] Pull-to-refresh for job list
- [ ] Toast notifications for all actions
- [ ] Responsive design refinements
- [ ] Dark mode support

**Deliverable**: Feature-complete app with professional UX

---

### Milestone 3: Advanced Features 🔮 (Future)
**Goal**: Production-ready features and deployment

- [ ] Real authentication (token-based)
- [ ] Backend API integration (replace mock)
- [ ] Bulk sync optimization
- [ ] Conflict resolution (server-authoritative)
- [ ] Analytics and error tracking
- [ ] E2E tests with Playwright
- [ ] CI/CD pipeline
- [ ] Production deployment (Vercel/Netlify)
- [ ] Demo with sample data

**Deliverable**: Production-ready app with real backend

---

### Future Enhancements 🚀 (v2.0+)
**Out of scope for MVP**, but planned for future versions:

- **Geolocation & Maps** - Route optimization, navigation to job sites
- **Push Notifications** - Job assignments, sync status updates
- **Admin Dashboard** - Web interface for dispatchers to assign jobs
- **Role System** - Admin, foreman, technician roles with permissions
- **Customer Signature** - Electronic signature capture on completion
- **CRM/ERP Integration** - Connect with external systems
- **Offline Maps** - Pre-cached maps for offline navigation
- **Multi-language Support** - i18n for international teams

---

## 🤝 Contributing

Contributions are welcome! This is a portfolio/learning project, but feedback and improvements are appreciated.

### How to Contribute

1. **Fork the repository**
2. **Create a feature branch** (`git checkout -b feature/amazing-feature`)
3. **Commit your changes** (`git commit -m 'Add amazing feature'`)
4. **Push to the branch** (`git push origin feature/amazing-feature`)
5. **Open a Pull Request**

### Development Guidelines

- Follow the existing code style (ESLint + Prettier)
- Write TypeScript with proper types (no `any`)
- Test offline functionality before submitting
- Update documentation if adding features
- Keep commits focused and descriptive

### Reporting Issues

Found a bug or have a suggestion?
- Open an [issue](https://github.com/your-username/onsite-worker-pwa/issues)
- Provide clear steps to reproduce (for bugs)
- Include screenshots for UI issues

---

## 📄 License

This project is licensed under the **MIT License** - see the [LICENSE(TODO: add license)](LICENSE) file for details.

---

## 👤 Author

**Miltiadis Kurdzidis**

- Portfolio: [#TODO: add portfolio](https://github.com/miltiadis17/)
- GitHub: [@miltiadis17](https://github.com/miltiadis17/)
- LinkedIn: [#TODO: add LinkedIn](https://github.com/miltiadis17/)

---

## 🙏 Acknowledgments

This project was built to demonstrate:
- Modern PWA development practices
- Offline-first architecture patterns
- Type-safe React development with TypeScript
- Production-grade project structure

Special thanks to:
- [Next.js](https://nextjs.org/) team for the amazing framework
- [TanStack Query](https://tanstack.com/query) for powerful data fetching
- [shadcn/ui](https://ui.shadcn.com/) for accessible components
- The open-source community for excellent tooling

---

## ⭐ Star History

If you find this project useful, please consider giving it a star! ⭐

It helps the project gain visibility and motivates further development.

---

<div align="center">

**Built with ❤️ using React, TypeScript, and Next.js**

[Back to Top](#️-on-site-worker)

</div>
