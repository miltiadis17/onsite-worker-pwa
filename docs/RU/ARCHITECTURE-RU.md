# Архитектура — On-Site Worker PWA

Этот документ описывает техническую архитектуру приложения On-Site Worker — Progressive Web App с приоритетом работы оффлайн для выездных специалистов.

**Версия:** 1.0
**Последнее обновление:** 2025-12-02
**Статус:** Финальная архитектура для MVP

---

## Содержание

1. [Стек технологий](#стек-технологий)
2. [Архитектурные решения и обоснования](#архитектурные-решения-и-обоснования)
3. [Структура проекта](#структура-проекта)
4. [Паттерны потоков данных](#паттерны-потоков-данных)
5. [Стратегия Offline-First](#стратегия-offline-first)
6. [Дизайн API слоя](#дизайн-api-слоя)
7. [Стратегия управления состоянием](#стратегия-управления-состоянием)
8. [Конфигурация PWA](#конфигурация-pwa)
9. [Обработка ошибок и логика повторных попыток](#обработка-ошибок-и-логика-повторных-попыток)
10. [Соображения производительности](#соображения-производительности)

---

## Стек технологий

### Основной фреймворк
- **React 18+** - Библиотека UI с поддержкой concurrent режима
- **TypeScript 5+** - Статическая типизация и улучшенный DX
- **Next.js 14+ (App Router)** - React фреймворк с:
  - Роутингом на основе файловой структуры
  - Поддержкой Server Components
  - Встроенными оптимизациями (Image, Font, Script)
  - Middleware для логики аутентификации/роутинга

### Управление состоянием
- **TanStack Query v5** (React Query) - Управление серверным состоянием
  - Автоматическое кэширование и фоновое обновление
  - Оптимистичные обновления
  - Дедупликация запросов
  - Очередь мутаций для оффлайн режима
- **Zustand 4+** - Управление клиентским/UI состоянием
  - Легковесный (1KB)
  - Встроенные devtools
  - Middleware для синхронизации с localStorage
  - Без boilerplate

### Стилизация и UI
- **Tailwind CSS 3+** - Utility-first CSS фреймворк
  - Дизайн mobile-first по умолчанию
  - Встроенная поддержка тёмной темы
  - Отличный tree-shaking
  - Быстрая разработка
- **shadcn/ui** - Библиотека доступных компонентов
  - Построена на Radix UI примитивах
  - Полностью кастомизируема с Tailwind
  - Copy-paste компоненты (не npm пакет)
  - Соответствует WAI-ARIA

### Формы и валидация
- **React Hook Form 7+** - Управление состоянием форм
  - Минимальные ре-рендеры
  - Встроенная валидация
  - Маленький размер бандла
  - Отличная поддержка TypeScript
- **Zod 3+** - Валидация схем
  - TypeScript-first подход
  - Композируемые валидаторы
  - Вывод типов
  - Интеграция с React Hook Form через `@hookform/resolvers`

### Оффлайн и хранение данных
- **Dexie.js 3+** - Обёртка над IndexedDB
  - TypeScript поддержка из коробки
  - Наблюдаемые запросы (live queries)
  - Продвинутые запросы (where, filter, orderBy)
  - Поддержка транзакций
  - Лучше для сложной логики синхронизации чем LocalForage
- **Кастомный слой синхронизации** - `lib/offline/sync.ts`
  - Синхронизация на основе очереди
  - Логика повторов с экспоненциальной задержкой
  - Разрешение конфликтов (last-write-wins для MVP)

### API коммуникация
- **Axios 1+** - HTTP клиент
  - Interceptors для обработки auth/ошибок
  - Трансформация запросов/ответов
  - Встроенная поддержка timeout
  - Лучшее определение оффлайн режима чем fetch
  - Автоматический парсинг JSON
  - Отмена запросов

### PWA
- **@ducanh2912/next-pwa** - Next.js PWA плагин
  - Интеграция с Workbox
  - Автогенерация service worker
  - Стратегии прекэширования
  - Runtime кэширование
  - Оффлайн fallback
- **Web App Manifest** - Метаданные PWA

### Инструменты разработки
- **ESLint 8+** - Линтинг с Next.js конфигом
- **Prettier 3+** - Форматирование кода
- **TypeScript 5+** - Статическая типизация
- **Husky** - Git hooks для pre-commit проверок

---

## Архитектурные решения и обоснования

### Почему Zustand, а не Redux/Context?

**Решение:** Использовать Zustand для UI/клиентского состояния

**Обоснование:**
- ✅ Минимальный boilerplate (без actions, reducers, providers)
- ✅ Отличный вывод типов TypeScript
- ✅ Persist middleware для оффлайн состояния
- ✅ Может использоваться вне React компонентов
- ✅ Идеально для online/offline статуса, UI модалок, уведомлений
- ❌ Redux избыточен для приложения такого размера
- ❌ Context вызывает лишние ре-рендеры

**Применение:** Хранение текущего специалиста, онлайн статуса, статуса очереди синхронизации, UI состояния (модалки, уведомления)

---

### Почему TanStack Query, а не SWR?

**Решение:** Использовать TanStack Query для серверного состояния

**Обоснование:**
- ✅ Мощнее для offline-first (очередь мутаций)
- ✅ Встроенные оптимистичные обновления
- ✅ Лучшие DevTools
- ✅ Более гранулярный контроль кэша
- ✅ Поддержка зависимых запросов
- ✅ Лучшая поддержка TypeScript

**Применение:** Управление задачами, отчётами, материалами из API/IndexedDB

---

### Почему Axios, а не Fetch API?

**Решение:** Использовать Axios для HTTP запросов

**Обоснование:**
- ✅ Interceptors (для auth токенов, логирования ошибок, логики повторов)
- ✅ Автоматическая трансформация JSON
- ✅ Встроенный timeout (критично для определения оффлайн)
- ✅ Отмена запросов
- ✅ Лучшая структура обработки ошибок
- ✅ Обратная совместимость со старыми браузерами (если нужно)

**Пример:**
```typescript
// lib/api/client.ts
const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || '/api',
  timeout: 10000, // 10s timeout для определения оффлайн
});

// Request interceptor
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Response interceptor для определения оффлайн
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (!error.response) {
      // Сетевая ошибка - вероятно оффлайн
      store.getState().setOnlineStatus(false);
    }
    return Promise.reject(error);
  }
);
```

---

### Почему Dexie.js, а не LocalForage?

**Решение:** Использовать Dexie.js для IndexedDB

**Обоснование:**
- ✅ Более мощные запросы (where, filter, orderBy)
- ✅ Live queries (observables) для обновления UI в реальном времени
- ✅ Лучшая поддержка TypeScript
- ✅ Поддержка транзакций (критично для синхронизации)
- ✅ Управление версиями для миграций схемы
- ✅ Лучшая документация и сообщество
- ❌ LocalForage слишком простой для сложной логики синхронизации

**Пример:**
```typescript
// lib/offline/db.ts
import Dexie, { Table } from 'dexie';

export interface Job {
  id: string;
  title: string;
  description: string;
  address: string;
  customerName: string;
  customerPhone?: string;
  scheduledAt: string;
  status: 'new' | 'in_progress' | 'completed';
  masterId: string;
  updatedAt: number; // для разрешения конфликтов
}

export interface Report {
  id: string;
  jobId: string;
  masterId: string;
  createdAt: string;
  description: string;
  materialsUsed: { materialId: string; quantity: number }[];
  photos: string[];
  syncStatus: 'pending' | 'synced' | 'failed';
  retryCount: number;
  updatedAt: number;
}

export interface Material {
  id: string;
  name: string;
  unit: string;
}

class OnSiteWorkerDB extends Dexie {
  jobs!: Table<Job>;
  reports!: Table<Report>;
  materials!: Table<Material>;

  constructor() {
    super('OnSiteWorkerDB');
    this.version(1).stores({
      jobs: 'id, masterId, status, scheduledAt',
      reports: 'id, jobId, masterId, syncStatus, updatedAt',
      materials: 'id, name',
    });
  }
}

export const db = new OnSiteWorkerDB();
```

---

### Почему Tailwind CSS, а не CSS Modules?

**Решение:** Использовать Tailwind CSS для стилизации

**Обоснование:**
- ✅ Mobile-first по умолчанию (идеально для PWA)
- ✅ Быстрое прототипирование
- ✅ Меньший CSS бандл (tree-shaking)
- ✅ Нет конфликтов именования
- ✅ Отличные утилиты для responsive
- ✅ Встроенная тёмная тема
- ✅ Идеально работает с shadcn/ui

---

### Почему shadcn/ui, а не Material-UI/Chakra?

**Решение:** Использовать shadcn/ui для UI компонентов

**Обоснование:**
- ✅ Copy-paste, а не npm зависимость (лучший контроль)
- ✅ Построен на Radix UI (доступность)
- ✅ На основе Tailwind (согласованная стилизация)
- ✅ Полностью кастомизируемый (вы владеете кодом)
- ✅ Меньший размер бандла
- ❌ Material-UI слишком тяжелый
- ❌ Chakra имеет свою систему стилизации (конфликтует с Tailwind)

---

### Почему React Hook Form + Zod?

**Решение:** Использовать React Hook Form с Zod валидацией

**Обоснование:**
- ✅ Минимальные ре-рендеры (неконтролируемые инпуты)
- ✅ TypeScript-first валидация с Zod
- ✅ Вывод типов из схемы
- ✅ Лучшая производительность чем Formik
- ✅ Меньший размер бандла

**Пример:**
```typescript
// components/reports/ReportForm.tsx
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const reportSchema = z.object({
  description: z.string().min(10, 'Описание должно содержать минимум 10 символов'),
  materialsUsed: z.array(z.object({
    materialId: z.string(),
    quantity: z.number().positive(),
  })),
  photos: z.array(z.string()).max(5, 'Максимум 5 фотографий'),
});

type ReportFormData = z.infer<typeof reportSchema>;

export function ReportForm() {
  const { register, handleSubmit, formState: { errors } } = useForm<ReportFormData>({
    resolver: zodResolver(reportSchema),
  });

  const onSubmit = async (data: ReportFormData) => {
    // Сохранить в IndexedDB с syncStatus: 'pending'
  };

  return <form onSubmit={handleSubmit(onSubmit)}>...</form>;
}
```

---

## Структура проекта

```
onsite-worker-pwa/
├── public/
│   ├── icons/
│   │   ├── icon-72x72.png
│   │   ├── icon-96x96.png
│   │   ├── icon-128x128.png
│   │   ├── icon-144x144.png
│   │   ├── icon-152x152.png
│   │   ├── icon-192x192.png
│   │   ├── icon-384x384.png
│   │   └── icon-512x512.png
│   ├── manifest.json             # PWA манифест
│   └── offline-fallback.html     # Оффлайн fallback страница
│
├── src/
│   ├── app/                      # Next.js App Router
│   │   ├── layout.tsx            # Корневой layout с провайдерами
│   │   ├── page.tsx              # Landing/redirect страница
│   │   ├── globals.css           # Импорты Tailwind + глобальные стили
│   │   │
│   │   ├── (auth)/               # Auth группа роутов
│   │   │   └── select-technician/
│   │   │       └── page.tsx      # Выбор специалиста
│   │   │
│   │   ├── (app)/                # Основная группа роутов (требует auth)
│   │   │   ├── layout.tsx        # App layout (header, nav)
│   │   │   ├── jobs/
│   │   │   │   ├── page.tsx      # Список задач
│   │   │   │   └── [id]/
│   │   │   │       ├── page.tsx  # Детали задачи
│   │   │   │       └── report/
│   │   │   │           └── page.tsx  # Форма отчёта
│   │   │   └── sync/
│   │   │       └── page.tsx      # Экран статуса синхронизации
│   │   │
│   │   └── api/                  # API роуты (для mock данных)
│   │       ├── jobs/
│   │       │   ├── route.ts      # GET /api/jobs
│   │       │   └── [id]/
│   │       │       └── route.ts  # GET /api/jobs/:id
│   │       ├── reports/
│   │       │   └── route.ts      # POST /api/reports
│   │       └── materials/
│   │           └── route.ts      # GET /api/materials
│   │
│   ├── components/
│   │   ├── ui/                   # shadcn/ui компоненты (copy-paste)
│   │   │   ├── button.tsx
│   │   │   ├── card.tsx
│   │   │   ├── input.tsx
│   │   │   ├── select.tsx
│   │   │   ├── toast.tsx
│   │   │   └── ...
│   │   │
│   │   ├── jobs/
│   │   │   ├── JobCard.tsx       # Карточка одной задачи
│   │   │   ├── JobList.tsx       # Список задач с фильтрами
│   │   │   ├── JobDetails.tsx    # Просмотр деталей задачи
│   │   │   └── JobStatusBadge.tsx
│   │   │
│   │   ├── reports/
│   │   │   ├── ReportForm.tsx    # Основная форма отчёта
│   │   │   ├── MaterialsSelector.tsx
│   │   │   ├── PhotoUploader.tsx
│   │   │   └── ReportSummary.tsx
│   │   │
│   │   ├── sync/
│   │   │   ├── SyncStatusWidget.tsx   # Индикатор синхронизации в хедере
│   │   │   ├── SyncQueue.tsx          # Список ожидающих элементов
│   │   │   └── OnlineIndicator.tsx    # Бейдж онлайн/оффлайн
│   │   │
│   │   ├── layout/
│   │   │   ├── AppHeader.tsx
│   │   │   ├── AppNav.tsx
│   │   │   └── AppLayout.tsx
│   │   │
│   │   └── providers/
│   │       ├── QueryProvider.tsx      # Настройка TanStack Query
│   │       └── ToastProvider.tsx      # Уведомления toast
│   │
│   ├── lib/
│   │   ├── offline/
│   │   │   ├── db.ts             # Схема Dexie базы данных
│   │   │   ├── jobs.ts           # Операции с кэшем задач
│   │   │   ├── reports.ts        # CRUD отчётов + статус синхронизации
│   │   │   ├── materials.ts      # Кэш материалов
│   │   │   └── sync.ts           # Оркестратор синхронизации
│   │   │
│   │   ├── api/
│   │   │   ├── client.ts         # Экземпляр Axios + interceptors
│   │   │   ├── jobs.ts           # API функции для задач
│   │   │   ├── reports.ts        # API функции для отчётов
│   │   │   └── materials.ts      # API функции для материалов
│   │   │
│   │   └── utils/
│   │       ├── date.ts           # Форматирование дат (date-fns)
│   │       ├── cn.ts             # Слияние Tailwind классов (clsx + twMerge)
│   │       └── storage.ts        # Хелперы для LocalStorage
│   │
│   ├── hooks/
│   │   ├── useOnlineStatus.ts    # Определение онлайн/оффлайн
│   │   ├── useJobs.ts            # TanStack Query хуки для задач
│   │   ├── useReports.ts         # TanStack Query хуки для отчётов
│   │   ├── useMaterials.ts       # TanStack Query хуки для материалов
│   │   └── useSync.ts            # Триггер синхронизации + статус
│   │
│   ├── store/
│   │   ├── authStore.ts          # Состояние текущего специалиста
│   │   ├── syncStore.ts          # Статус очереди синхронизации
│   │   └── uiStore.ts            # UI состояние (модалки, уведомления)
│   │
│   ├── types/
│   │   ├── job.ts
│   │   ├── report.ts
│   │   ├── material.ts
│   │   ├── master.ts
│   │   └── api.ts                # Типы API ответов
│   │
│   └── middleware.ts             # Next.js middleware (проверка auth)
│
├── docs/
│   ├── PRD-onsite-worker.md
│   ├── ARCHITECTURE.md           # Английская версия
│   └── ARCHITECTURE-RU.md        # Этот файл
│
├── .eslintrc.json
├── .prettierrc
├── tailwind.config.ts
├── next.config.js                # Включает PWA конфигурацию
├── tsconfig.json
└── package.json
```

---

## Паттерны потоков данных

### Паттерн 1: Начальная загрузка (Cache-First)

```
Пользователь открывает приложение
    ↓
[Проверка выбран ли специалист] ──→ Нет → Редирект на /select-technician
    ↓ Да
[Активация хука useOnlineStatus]
    ↓
┌──────────────────────────────────┐
│  TanStack Query: useJobs()       │
│  queryFn: async () => {          │
│    1. Загрузка из IndexedDB      │ ← ВСЕГДА ПЕРВЫМ (мгновенный UI)
│    2. Если онлайн, загрузка API  │
│    3. Слияние и обновление DB    │
│    4. Возврат объединённых данных│
│  }                               │
└──────────────────────────────────┘
    ↓
[Рендер списка задач с кэшированными данными]
    ↓
[Фон: Загрузка последних данных из API если онлайн]
    ↓
[Тихое обновление UI при новых данных]
```

**Реализация:**
```typescript
// hooks/useJobs.ts
export function useJobs(masterId: string) {
  const { isOnline } = useOnlineStatus();

  return useQuery({
    queryKey: ['jobs', masterId],
    queryFn: async () => {
      // 1. Всегда сначала читаем из кэша (мгновенно)
      const cachedJobs = await db.jobs
        .where('masterId')
        .equals(masterId)
        .toArray();

      // 2. Если онлайн, загружаем свежие данные
      if (isOnline) {
        try {
          const { data } = await apiClient.get<Job[]>(`/jobs?masterId=${masterId}`);

          // 3. Обновляем кэш
          await db.jobs.bulkPut(data);

          return data;
        } catch (error) {
          // Сетевая ошибка - возвращаем кэшированные данные
          return cachedJobs;
        }
      }

      // Оффлайн - возвращаем кэшированные данные
      return cachedJobs;
    },
    staleTime: 5 * 60 * 1000, // 5 минут
    gcTime: 30 * 60 * 1000, // 30 минут (раньше было cacheTime)
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
  });
}
```

---

### Паттерн 2: Создание отчёта (Write-Through с очередью)

```
Пользователь отправляет форму отчёта
    ↓
[Валидация схемой Zod]
    ↓ Валидно
[Генерация уникального ID (uuid)]
    ↓
┌──────────────────────────────────────────┐
│ Мутация: createReport                    │
│                                          │
│ mutationFn: async (data) => {            │
│   1. Сохранение в IndexedDB              │
│      syncStatus: 'pending'               │
│   2. Локальное обновление статуса Job    │
│   3. Если онлайн, попытка API вызова     │
│   4. Обновление syncStatus по результату │
│ }                                        │
└──────────────────────────────────────────┘
    ↓
    ├─→ ОНЛАЙН и API успех
    │   ├─→ Обновление syncStatus: 'synced'
    │   ├─→ Обновление Job на сервере
    │   └─→ Показ уведомления об успехе
    │
    ├─→ ОНЛАЙН и API ошибка
    │   ├─→ Оставить syncStatus: 'pending'
    │   ├─→ Добавить в очередь повторов
    │   └─→ Показ "Повторим попытку" уведомления
    │
    └─→ ОФФЛАЙН
        ├─→ Оставить syncStatus: 'pending'
        ├─→ Добавить в очередь синхронизации
        └─→ Показ "Сохранено локально" уведомления
```

**Реализация:**
```typescript
// hooks/useReports.ts
export function useCreateReport() {
  const { isOnline } = useOnlineStatus();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (reportData: Omit<Report, 'id' | 'syncStatus' | 'retryCount' | 'updatedAt'>) => {
      const report: Report = {
        ...reportData,
        id: uuid(),
        syncStatus: 'pending',
        retryCount: 0,
        updatedAt: Date.now(),
      };

      // 1. Сначала сохраняем в IndexedDB (гарантирует безопасность данных)
      await db.reports.add(report);

      // 2. Локально обновляем статус задачи
      await db.jobs.update(report.jobId, {
        status: 'completed',
        updatedAt: Date.now(),
      });

      // 3. Если онлайн, пытаемся синхронизировать сразу
      if (isOnline) {
        try {
          const { data } = await apiClient.post('/reports', report);

          // Успех - отмечаем как синхронизированный
          await db.reports.update(report.id, {
            syncStatus: 'synced',
            updatedAt: Date.now(),
          });

          return { ...report, syncStatus: 'synced' as const };
        } catch (error) {
          // Ошибка API - повторим позже
          console.error('Не удалось синхронизировать отчёт:', error);
          return report; // Всё ещё pending
        }
      }

      // Оффлайн - синхронизируем позже
      return report;
    },
    onSuccess: () => {
      // Инвалидируем запрос задач для обновления UI
      queryClient.invalidateQueries({ queryKey: ['jobs'] });
    },
  });
}
```

---

### Паттерн 3: Фоновая синхронизация при переподключении

```
[Изменение статуса сети]
    ↓
[useOnlineStatus определяет онлайн]
    ↓
[Запуск процесса синхронизации через useSync]
    ↓
┌───────────────────────────────────┐
│ lib/offline/sync.ts               │
│                                   │
│ syncPendingReports() {            │
│   1. Запрос всех 'pending' отчётов│
│   2. Для каждого отчёта:          │
│      - Отправка в API             │
│      - При успехе: 'synced'       │
│      - При ошибке: 'failed'       │
│      - Увеличение retryCount      │
│   3. Обновление UI статуса синхр. │
│ }                                 │
└───────────────────────────────────┘
    ↓
[Обновление syncStore с результатами]
    ↓
[Показ уведомления если всё синхронизировано]
```

**Реализация:**
```typescript
// lib/offline/sync.ts
import { db } from './db';
import { apiClient } from '../api/client';
import { useSyncStore } from '@/store/syncStore';

export async function syncPendingReports(): Promise<SyncResult> {
  const pendingReports = await db.reports
    .where('syncStatus')
    .equals('pending')
    .or('syncStatus')
    .equals('failed')
    .toArray();

  if (pendingReports.length === 0) {
    return { success: 0, failed: 0 };
  }

  let successCount = 0;
  let failedCount = 0;

  for (const report of pendingReports) {
    try {
      // Попытка отправки в API
      await apiClient.post('/reports', report);

      // Успех - отмечаем как синхронизированный
      await db.reports.update(report.id, {
        syncStatus: 'synced',
        retryCount: 0,
        updatedAt: Date.now(),
      });

      successCount++;
    } catch (error) {
      // Неудача - увеличиваем счётчик попыток
      await db.reports.update(report.id, {
        syncStatus: 'failed',
        retryCount: report.retryCount + 1,
        updatedAt: Date.now(),
      });

      failedCount++;
    }
  }

  // Обновляем глобальный статус синхронизации
  useSyncStore.getState().updateSyncStatus({
    pendingCount: failedCount,
    lastSyncAt: new Date().toISOString(),
  });

  return { success: successCount, failed: failedCount };
}

// Хук для компонентов
export function useSync() {
  const { isOnline } = useOnlineStatus();

  return useMutation({
    mutationFn: syncPendingReports,
    onSuccess: (result) => {
      if (result.success > 0) {
        toast.success(`${result.success} отчётов синхронизировано`);
      }
      if (result.failed > 0) {
        toast.warning(`${result.failed} отчётов не удалось синхронизировать`);
      }
    },
  });
}
```

---

### Паттерн 4: Оптимистичные обновления

Для лучшего UX обновляем UI немедленно, не дожидаясь сервера:

```typescript
// hooks/useJobs.ts
export function useUpdateJobStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ jobId, status }: { jobId: string; status: JobStatus }) => {
      // Обновляем IndexedDB
      await db.jobs.update(jobId, { status, updatedAt: Date.now() });

      // Пытаемся синхронизировать если онлайн
      if (navigator.onLine) {
        await apiClient.patch(`/jobs/${jobId}`, { status });
      }

      return { jobId, status };
    },

    // Оптимистичное обновление
    onMutate: async ({ jobId, status }) => {
      // Отменяем исходящие запросы
      await queryClient.cancelQueries({ queryKey: ['jobs'] });

      // Снимок текущего состояния
      const previousJobs = queryClient.getQueryData<Job[]>(['jobs']);

      // Оптимистично обновляем кэш
      queryClient.setQueryData<Job[]>(['jobs'], (old) =>
        old?.map((job) => job.id === jobId ? { ...job, status } : job)
      );

      return { previousJobs };
    },

    // Откат при ошибке
    onError: (err, variables, context) => {
      if (context?.previousJobs) {
        queryClient.setQueryData(['jobs'], context.previousJobs);
      }
      toast.error('Не удалось обновить статус задачи');
    },
  });
}
```

---

## Стратегия Offline-First

### Стратегия кэширования Service Worker

```javascript
// next.config.js
const withPWA = require('@ducanh2912/next-pwa').default({
  dest: 'public',
  disable: process.env.NODE_ENV === 'development',
  register: true,
  skipWaiting: true,
  runtimeCaching: [
    {
      urlPattern: /^https:\/\/fonts\.(?:googleapis|gstatic)\.com\/.*/i,
      handler: 'CacheFirst',
      options: {
        cacheName: 'google-fonts',
        expiration: {
          maxEntries: 4,
          maxAgeSeconds: 365 * 24 * 60 * 60, // 1 год
        },
      },
    },
    {
      urlPattern: /^https:\/\/.*\.(?:png|jpg|jpeg|svg|gif|webp)$/i,
      handler: 'CacheFirst',
      options: {
        cacheName: 'images',
        expiration: {
          maxEntries: 64,
          maxAgeSeconds: 30 * 24 * 60 * 60, // 30 дней
        },
      },
    },
    {
      urlPattern: /^\/api\/jobs.*/i,
      handler: 'NetworkFirst',
      options: {
        cacheName: 'api-jobs',
        networkTimeoutSeconds: 10,
        expiration: {
          maxEntries: 50,
          maxAgeSeconds: 5 * 60, // 5 минут
        },
      },
    },
    {
      urlPattern: /^\/api\/materials.*/i,
      handler: 'CacheFirst',
      options: {
        cacheName: 'api-materials',
        expiration: {
          maxEntries: 1,
          maxAgeSeconds: 24 * 60 * 60, // 24 часа
        },
      },
    },
  ],
});

module.exports = withPWA({
  // Ваша конфигурация Next.js
});
```

### Определение оффлайн режима

```typescript
// hooks/useOnlineStatus.ts
import { useEffect } from 'react';
import { create } from 'zustand';

interface OnlineStore {
  isOnline: boolean;
  setOnline: (status: boolean) => void;
}

const useOnlineStore = create<OnlineStore>((set) => ({
  isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
  setOnline: (status) => set({ isOnline: status }),
}));

export function useOnlineStatus() {
  const { isOnline, setOnline } = useOnlineStore();

  useEffect(() => {
    const handleOnline = () => {
      setOnline(true);
      // Запускаем синхронизацию
      syncPendingReports();
    };

    const handleOffline = () => {
      setOnline(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [setOnline]);

  return { isOnline };
}
```

---

## Дизайн API слоя

### Настройка API клиента

```typescript
// lib/api/client.ts
import axios, { AxiosError } from 'axios';
import { useAuthStore } from '@/store/authStore';

export const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || '/api',
  timeout: 10000, // 10 секунд
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
apiClient.interceptors.request.use(
  (config) => {
    const { currentMaster } = useAuthStore.getState();
    if (currentMaster) {
      config.headers['X-Master-Id'] = currentMaster.id;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    // Сетевая ошибка - вероятно оффлайн
    if (!error.response) {
      console.log('Сетевая ошибка - приложение оффлайн');
      // Обновляем онлайн статус
      useOnlineStore.getState().setOnline(false);
    }

    // 401 - не авторизован
    if (error.response?.status === 401) {
      useAuthStore.getState().clearMaster();
      window.location.href = '/select-technician';
    }

    return Promise.reject(error);
  }
);
```

### API функции

```typescript
// lib/api/jobs.ts
import { apiClient } from './client';
import { Job } from '@/types/job';

export const jobsApi = {
  getAll: (masterId: string) =>
    apiClient.get<Job[]>('/jobs', { params: { masterId } }),

  getById: (id: string) =>
    apiClient.get<Job>(`/jobs/${id}`),

  updateStatus: (id: string, status: Job['status']) =>
    apiClient.patch<Job>(`/jobs/${id}`, { status }),
};

// lib/api/reports.ts
import { Report } from '@/types/report';

export const reportsApi = {
  create: (report: Omit<Report, 'id' | 'syncStatus' | 'retryCount'>) =>
    apiClient.post<Report>('/reports', report),

  getByJobId: (jobId: string) =>
    apiClient.get<Report[]>('/reports', { params: { jobId } }),
};

// lib/api/materials.ts
import { Material } from '@/types/material';

export const materialsApi = {
  getAll: () => apiClient.get<Material[]>('/materials'),
};
```

---

## Стратегия управления состоянием

### Zustand хранилища

```typescript
// store/authStore.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Master } from '@/types/master';

interface AuthState {
  currentMaster: Master | null;
  setMaster: (master: Master) => void;
  clearMaster: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      currentMaster: null,
      setMaster: (master) => set({ currentMaster: master }),
      clearMaster: () => set({ currentMaster: null }),
    }),
    {
      name: 'onsite-auth',
    }
  )
);

// store/syncStore.ts
interface SyncState {
  pendingCount: number;
  lastSyncAt: string | null;
  isSyncing: boolean;
  updateSyncStatus: (status: Partial<Omit<SyncState, 'updateSyncStatus' | 'setSyncing'>>) => void;
  setSyncing: (isSyncing: boolean) => void;
}

export const useSyncStore = create<SyncState>((set) => ({
  pendingCount: 0,
  lastSyncAt: null,
  isSyncing: false,
  updateSyncStatus: (status) => set(status),
  setSyncing: (isSyncing) => set({ isSyncing }),
}));

// store/uiStore.ts
interface UIState {
  isInstallPromptVisible: boolean;
  showInstallPrompt: () => void;
  hideInstallPrompt: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  isInstallPromptVisible: false,
  showInstallPrompt: () => set({ isInstallPromptVisible: true }),
  hideInstallPrompt: () => set({ isInstallPromptVisible: false }),
}));
```

---

## Конфигурация PWA

### Манифест

```json
// public/manifest.json
{
  "name": "On-Site Worker",
  "short_name": "OnSite",
  "description": "Offline-first приложение для выездных специалистов",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#ffffff",
  "theme_color": "#3b82f6",
  "orientation": "portrait",
  "icons": [
    {
      "src": "/icons/icon-72x72.png",
      "sizes": "72x72",
      "type": "image/png",
      "purpose": "any maskable"
    },
    {
      "src": "/icons/icon-96x96.png",
      "sizes": "96x96",
      "type": "image/png",
      "purpose": "any maskable"
    },
    {
      "src": "/icons/icon-128x128.png",
      "sizes": "128x128",
      "type": "image/png",
      "purpose": "any maskable"
    },
    {
      "src": "/icons/icon-144x144.png",
      "sizes": "144x144",
      "type": "image/png",
      "purpose": "any maskable"
    },
    {
      "src": "/icons/icon-152x152.png",
      "sizes": "152x152",
      "type": "image/png",
      "purpose": "any maskable"
    },
    {
      "src": "/icons/icon-192x192.png",
      "sizes": "192x192",
      "type": "image/png",
      "purpose": "any maskable"
    },
    {
      "src": "/icons/icon-384x384.png",
      "sizes": "384x384",
      "type": "image/png",
      "purpose": "any maskable"
    },
    {
      "src": "/icons/icon-512x512.png",
      "sizes": "512x512",
      "type": "image/png",
      "purpose": "any maskable"
    }
  ]
}
```

---

## Обработка ошибок и логика повторных попыток

### Экспоненциальная задержка для синхронизации

```typescript
// lib/offline/sync.ts
const MAX_RETRIES = 5;
const BASE_DELAY = 1000; // 1 секунда

export async function syncWithRetry(report: Report): Promise<boolean> {
  const retryCount = report.retryCount || 0;

  if (retryCount >= MAX_RETRIES) {
    console.error(`Достигнуто максимальное количество попыток для отчёта ${report.id}`);
    return false;
  }

  try {
    await apiClient.post('/reports', report);
    return true;
  } catch (error) {
    const delay = BASE_DELAY * Math.pow(2, retryCount); // Экспоненциальная задержка
    console.log(`Попытка ${retryCount + 1} через ${delay}ms`);

    await new Promise((resolve) => setTimeout(resolve, delay));

    // Обновляем счётчик попыток
    await db.reports.update(report.id, {
      retryCount: retryCount + 1,
    });

    return syncWithRetry({ ...report, retryCount: retryCount + 1 });
  }
}
```

---

## Соображения производительности

### 1. Разделение кода
- Использовать динамические импорты Next.js для тяжёлых компонентов
- Ленивая загрузка компонентов формы отчёта

```typescript
const ReportForm = dynamic(() => import('@/components/reports/ReportForm'), {
  loading: () => <Skeleton className="h-96" />,
});
```

### 2. Оптимизация изображений
- Использовать Next.js Image компонент
- Сжимать фото перед сохранением в IndexedDB
- Использовать формат WebP

```typescript
// lib/utils/image.ts
export async function compressImage(file: File): Promise<string> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d')!;

        // Максимальные размеры
        const MAX_WIDTH = 1024;
        const MAX_HEIGHT = 1024;

        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_WIDTH) {
            height *= MAX_WIDTH / width;
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width *= MAX_HEIGHT / height;
            height = MAX_HEIGHT;
          }
        }

        canvas.width = width;
        canvas.height = height;
        ctx.drawImage(img, 0, 0, width, height);

        resolve(canvas.toDataURL('image/webp', 0.8));
      };
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  });
}
```

### 3. Производительность IndexedDB
- Использовать bulk операции (bulkPut, bulkAdd)
- Индексировать часто запрашиваемые поля
- Ограничивать результаты запросов

### 4. Размер бандла
- Анализировать с помощью `@next/bundle-analyzer`
- Tree-shake неиспользуемый код
- Использовать более лёгкие альтернативы (date-fns вместо moment)

---

## Итоги

Эта архитектура обеспечивает:

✅ **Конкретные технологические решения** - Нет вариантов "или", каждое решение принято
✅ **Offline-first** - IndexedDB + Service Worker + очередь синхронизации
✅ **Типобезопасность** - TypeScript везде с Zod валидацией
✅ **Производительность** - Оптимистичные обновления, code splitting, сжатие изображений
✅ **Поддерживаемость** - Чёткая структура, разделение ответственности
✅ **Масштабируемость** - Готовность к функциям v2 (auth, геолокация и т.д.)

**Следующие шаги:**
1. Настроить проект с этими точными технологиями
2. Реализовать основной оффлайн слой (схема Dexie + синхронизация)
3. Построить список задач с TanStack Query
4. Создать форму отчёта с React Hook Form + Zod
5. Настроить PWA с next-pwa
6. Тщательно протестировать оффлайн сценарии
