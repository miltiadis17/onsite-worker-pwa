# Mock API Documentation

This directory contains mock API routes for the On-Site Worker PWA application.

## Overview

The mock API provides endpoints for:
- Masters (technicians)
- Jobs
- Reports
- Materials

All routes include simulated network delays (200-500ms) to mimic real API behavior.

## Available Endpoints

### Masters

#### GET /api/masters
Get all masters (technicians).

**Response:**
```json
[
  {
    "id": "master-1",
    "name": "Андрей Иванов"
  }
]
```

#### GET /api/masters/:id
Get a single master by ID.

**Response:**
```json
{
  "id": "master-1",
  "name": "Андрей Иванов"
}
```

---

### Jobs

#### GET /api/jobs
Get all jobs, optionally filtered by masterId.

**Query Parameters:**
- `masterId` (optional) - Filter jobs by master ID

**Response:**
```json
[
  {
    "id": "job-1",
    "title": "Установка розеток на кухне",
    "description": "Установить 3 новые розетки на кухне...",
    "address": "г. Москва, ул. Ленина, д. 10, кв. 25",
    "customerName": "Иванова Мария Петровна",
    "customerPhone": "+7 (915) 123-45-67",
    "scheduledAt": "2025-12-03T10:00:00.000Z",
    "status": "new",
    "masterId": "master-1",
    "updatedAt": 1733234567890
  }
]
```

#### GET /api/jobs/:id
Get a single job by ID.

**Response:**
```json
{
  "id": "job-1",
  "title": "Установка розеток на кухне",
  ...
}
```

#### PATCH /api/jobs/:id
Update a job (typically status).

**Request Body:**
```json
{
  "status": "in_progress"
}
```

**Response:**
```json
{
  "id": "job-1",
  "status": "in_progress",
  "updatedAt": 1733234567890,
  ...
}
```

---

### Reports

#### GET /api/reports
Get all reports, optionally filtered by jobId or masterId.

**Query Parameters:**
- `jobId` (optional) - Filter reports by job ID
- `masterId` (optional) - Filter reports by master ID

**Response:**
```json
[
  {
    "id": "report-1",
    "jobId": "job-4",
    "masterId": "master-1",
    "createdAt": "2025-12-02T10:00:00.000Z",
    "description": "Проложен кабель ВВГ 3x2.5...",
    "materialsUsed": [
      {
        "materialId": "mat-1",
        "quantity": 15
      }
    ],
    "photos": [],
    "syncStatus": "synced",
    "retryCount": 0,
    "updatedAt": 1733234567890
  }
]
```

#### POST /api/reports
Create a new report.

**Request Body:**
```json
{
  "jobId": "job-1",
  "masterId": "master-1",
  "description": "Установлены 3 розетки...",
  "materialsUsed": [
    {
      "materialId": "mat-3",
      "quantity": 3
    }
  ],
  "photos": [],
  "createdAt": "2025-12-03T12:00:00.000Z"
}
```

**Response:** (201 Created)
```json
{
  "id": "report-2",
  "jobId": "job-1",
  "masterId": "master-1",
  "description": "Установлены 3 розетки...",
  "materialsUsed": [...],
  "photos": [],
  "syncStatus": "synced",
  "retryCount": 0,
  "createdAt": "2025-12-03T12:00:00.000Z",
  "updatedAt": 1733234567890
}
```

**Side Effect:** Automatically updates the related job status to "completed".

#### GET /api/reports/:id
Get a single report by ID.

**Response:**
```json
{
  "id": "report-1",
  "jobId": "job-4",
  ...
}
```

---

### Materials

#### GET /api/materials
Get all materials.

**Response:**
```json
[
  {
    "id": "mat-1",
    "name": "Кабель ВВГ 3x2.5",
    "unit": "м"
  },
  {
    "id": "mat-2",
    "name": "Автоматический выключатель 16А",
    "unit": "шт"
  }
]
```

#### GET /api/materials/:id
Get a single material by ID.

**Response:**
```json
{
  "id": "mat-1",
  "name": "Кабель ВВГ 3x2.5",
  "unit": "м"
}
```

---

## Mock Data Storage

Mock data is stored in-memory in `mock-data.ts`. The data persists only during the server runtime and resets on restart.

### Default Data

- **3 Masters**: Андрей Иванов, Дмитрий Петров, Сергей Смирнов
- **5 Jobs**: Various statuses (new, in_progress, completed)
- **10 Materials**: Common electrical materials
- **1 Report**: Example completed report

## Usage with Axios Client

The Axios client is configured in `src/lib/api/client.ts` with:
- Base URL: `/api` (or `NEXT_PUBLIC_API_URL` env variable)
- Timeout: 10 seconds
- Request interceptor: Adds `X-Master-Id` header from auth store
- Response interceptor: Handles offline detection and auth errors

### Example Usage

```typescript
import { jobsApi } from '@/lib/api';

// Get all jobs for a master
const { data: jobs } = await jobsApi.getAll('master-1');

// Update job status
const { data: updatedJob } = await jobsApi.updateStatus('job-1', 'in_progress');
```

## Network Delays

All endpoints include artificial delays to simulate real network conditions:
- GET requests: 200-300ms
- POST requests: 500ms

This helps test loading states and offline behavior during development.

## Error Handling

All endpoints include try-catch blocks and return appropriate HTTP status codes:
- 200: Success
- 201: Created (POST /reports)
- 404: Resource not found
- 500: Internal server error
