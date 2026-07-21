# EnergyOS — AI Project Context Document

> **Purpose:** This document provides complete context about the EnergyOS project so that any AI assistant can immediately understand the codebase, architecture, and vision without requiring previous conversation history.

---

## 1. Project Overview

| Field | Description |
|---|---|
| **Project Name** | EnergyOS |
| **Internal Codename** | `hell-week` (legacy, being phased out) |
| **Version** | 0.1.0 |
| **Type** | Offline-first personal performance operating system |
| **Platform** | Web (React) + Desktop (Tauri v2) |
| **Primary Language** | TypeScript (strict mode) |

### Core Idea

EnergyOS is **not** a to-do app or habit tracker. It is a **personal performance operating system** designed to measure discipline, habits, productivity, and personal growth through:

- Daily tasks (called "missions")
- Daily self-reflection questionnaires (called "debriefs")
- Performance analytics and correlation insights
- Weekly/monthly reports with actionable recommendations

### Target Users

- Individuals focused on self-improvement and discipline
- People who want to understand **why** they succeed or fail, not just **whether** they completed a task
- Users who prefer offline-first, privacy-respecting tools

### Problem It Solves

Traditional productivity apps only track completion. EnergyOS tracks the **context** behind performance — sleep, energy, focus, stress, and obstacles — to reveal behavioral patterns and help users optimize their daily performance over time.

---

## 2. Product Philosophy

### Traditional Habit Trackers vs. EnergyOS

| Traditional Trackers | EnergyOS |
|---|---|
| "Did you complete the task?" | "Why did you succeed or fail?" |
| Binary yes/no tracking | Multi-dimensional self-analysis |
| No context | Sleep, energy, focus, stress tracking |
| No insights | Correlation analysis and recommendations |
| No long-term patterns | Trend analysis and performance reports |

### Core Principles

1. **Discipline Measurement** — Quantify consistency and self-discipline over time
2. **Self-Analysis** — Help users understand their behavioral patterns
3. **Performance Improvement** — Provide actionable insights based on data
4. **Long-term Behavioral Patterns** — Track trends across weeks, months, and years
5. **Offline-First** — All data stays on the user's device
6. **No AI Dependency** — Insights are generated through deterministic algorithms, not external AI services

---

## 3. Current Technology Stack

### Frontend

| Technology | Version | Purpose |
|---|---|---|
| React | 19.2.7 | UI framework |
| TypeScript | 6.0.2 | Type-safe development (strict mode) |
| Vite | 8.1.1 | Build tool and dev server |
| Tailwind CSS | 4.3.3 | Utility-first styling |
| Framer Motion | 12.42.2 | Animations and transitions |
| Recharts | 3.9.2 | Data visualization (charts) |
| Lucide React | 1.25.0 | Icon library |
| React Router DOM | 7.18.1 | Client-side routing |
| React Hook Form | 7.82.0 | Form state management |
| Zod | 4.4.3 | Schema validation |
| Zustand | 5.0.14 | State management (available, not heavily used yet) |
| Dexie | 4.4.4 | IndexedDB wrapper |
| CVA (class-variance-authority) | 0.7.1 | Component variant management |
| clsx | 2.1.1 | Conditional classnames |

### Desktop (Tauri v2)

| Technology | Version | Purpose |
|---|---|---|
| Tauri CLI | 2.11.4 | Desktop app framework |
| Tauri API | 2.11.1 | Native OS integration |
| Rust | (via Tauri) | Backend runtime for desktop builds |

### Development Tools

| Tool | Version | Purpose |
|---|---|---|
| Oxlint | 1.71.0 | Fast linting |
| ESLint | 10.7.0 | Additional linting rules |
| Prettier | 3.9.5 | Code formatting |
| PostCSS | 8.5.20 | CSS processing |
| shadcn-ui | 0.9.5 | Component library reference (not actively used) |

### Storage

| Technology | Purpose |
|---|---|
| IndexedDB | Browser-native offline database |
| Dexie.js | IndexedDB wrapper for cleaner API |

---

## 4. Architecture

### Folder Structure

```
EnergyOS/
├── index.html                    # Entry HTML
├── package.json                  # Dependencies and scripts
├── vite.config.ts                # Vite configuration with @/ alias
├── tailwind.config.js            # Tailwind theme customization
├── postcss.config.cjs            # PostCSS with Tailwind plugin
├── tsconfig.json                 # TypeScript project references
├── tsconfig.app.json             # TypeScript strict config for app
├── tsconfig.node.json            # TypeScript config for Node
├── src-tauri/                    # Tauri desktop configuration
│   ├── tauri.conf.json           # Tauri app config
│   ├── Cargo.toml                # Rust dependencies
│   ├── src/                      # Rust source (Tauri backend)
│   ├── icons/                    # App icons
│   └── capabilities/             # Tauri permissions
└── src/                          # Main application source
    ├── main.tsx                  # React entry point
    ├── App.tsx                   # Router and route definitions
    ├── index.css                 # Global styles and Tailwind theme
    ├── components/               # Reusable UI components
    │   ├── ui/                   # Base UI primitives
    │   ├── common/               # Task-related components
    │   ├── debrief/              # Debrief form components
    │   └── analytics/            # Analytics display components
    ├── pages/                    # Route-level page components
    ├── hooks/                    # Custom React hooks
    ├── services/                 # Business logic services
    ├── database/                 # Dexie database schema and CRUD
    ├── utils/                    # Utility functions and engines
    ├── lib/                      # Pure logic (correlations, reports)
    ├── types/                    # TypeScript type definitions
    ├── constants/                # (empty — reserved for future use)
    ├── styles/                   # (empty — reserved for future use)
    └── layouts/                  # Layout wrapper components
```

### Folder Responsibilities

| Folder | Responsibility |
|---|---|
| `src/components/ui/` | Base UI primitives: Button, Card, Input, Modal, Toast |
| `src/components/common/` | Task management: TaskForm, TaskItem, TaskList, TaskModal, DeleteConfirmModal, TasksSection |
| `src/components/debrief/` | Debrief form: DebriefModal, DebriefSlider, MissionStatusSelect, SleepInput, ObstaclePicker, ReflectionInput, DebriefDashboardCard |
| `src/components/analytics/` | Analytics display: Charts, Insights, PerformanceCards, QuickAnalytics, Reports |
| `src/pages/` | Page components: Dashboard, AnalyticsPage, Analytics (legacy), Reports, DebriefHistory |
| `src/hooks/` | Custom hooks: useTodayTasks, useHistory, useSettings, useDebrief, useToast, useAnalytics |
| `src/services/` | analyticsService — computed analytics, reports, trend data |
| `src/database/` | Dexie database class, CRUD operations, data helpers |
| `src/utils/` | insightsEngine (correlation rules), seedData (test data generator) |
| `src/lib/` | Pure logic: correlations (insight generation), reports (weekly/monthly), utils (cn helper) |
| `src/types/` | All TypeScript interfaces and type definitions |
| `src/layouts/` | MainLayout — navigation bar and content wrapper |

---

## 5. Current Features Implemented

### 5.1 Task Management (Missions)

**Status:** Fully implemented

| Feature | Details |
|---|---|
| Create tasks | Via modal form with validation (3-100 chars) |
| Edit tasks | Inline edit via modal, title only |
| Complete tasks | Toggle completion with visual feedback |
| Delete tasks | With confirmation modal |
| Validation | Zod schema + React Hook Form |
| Persistence | IndexedDB via Dexie, auto-saved to today's date |
| Daily scoping | Tasks are filtered by current date |

**Components:**
- `TasksSection` — Main orchestrator component
- `TaskList` — Renders list with AnimatePresence
- `TaskItem` — Individual task with toggle/edit/delete
- `TaskModal` — Create/edit modal wrapper
- `TaskForm` — Form with Zod validation
- `DeleteConfirmModal` — Confirmation dialog

### 5.2 Daily Debrief System

**Status:** Fully implemented

The debrief is an 8-step questionnaire:

| Step | Question | Input Type | Range |
|---|---|---|---|
| 1 | How would you rate today? | Slider | 1-10 |
| 2 | Did you complete today's mission? | Select | Yes / Partially / No |
| 3 | How many hours did you sleep? | Number input + presets | 0-24h |
| 4 | How was your energy today? | Slider | 1-10 |
| 5 | How focused were you today? | Slider | 1-10 |
| 6 | Stress level | Slider | 1-10 |
| 7 | What was today's biggest obstacle? | Grid picker (10 options) + textarea |
| 8 | One thing to do differently tomorrow | Textarea (300 char max) |

**Obstacle Types:** poor_sleep, phone, social_media, family, school, work, low_motivation, poor_planning, health, other

**Components:**
- `DebriefModal` — Full-screen modal with step navigation and animations
- `DebriefDashboardCard` — Dashboard card showing debrief status
- `DebriefSlider` — Reusable slider with labels
- `MissionStatusSelect` — Three-option selection
- `SleepInput` — Number input with quick-select presets
- `ObstaclePicker` — Grid of obstacle options
- `ReflectionInput` — Textarea with character counter

### 5.3 Analytics System

**Status:** Fully implemented

| Feature | Details |
|---|---|
| Discipline Score | Combined score from rating avg + task completion % |
| Streak Tracking | Consecutive days with debriefs |
| Average Metrics | Rating, sleep, energy, focus, stress |
| Trend Charts | Line, area, bar charts via Recharts |
| Period Selection | 7d, 30d, 90d, 1y filters |
| Obstacle Analysis | Frequency analysis with progress bars |
| Correlation Insights | Rule-based insight generation |

**Chart Types:**
- Performance Evolution (line)
- Task Completion Trend (area)
- Focus Trend (line)
- Energy Trend (line)
- Sleep Pattern (bar)

**Insight Rules (in `insightsEngine.ts`):**
1. Sleep consistency impact on rating
2. Energy and productivity correlation
3. Stress impact on performance
4. Obstacle frequency patterns
5. Progress comparison (recent vs. older)
6. Stress trend analysis
7. Energy stability analysis

### 5.4 Reports System

**Status:** Fully implemented

| Report Type | Details |
|---|---|
| Weekly Report | Performance score, mission completion, averages, recommendations |
| Monthly Report | Same as weekly + comparison with previous month |

**Report Components:**
- Performance Score (weighted composite)
- Mission Completion %
- Average Sleep, Energy, Focus, Stress
- Most Frequent Obstacle
- Biggest Improvement (monthly only)
- Needs Attention (monthly only)
- Actionable Recommendations

### 5.5 UI System

**Status:** Fully implemented

| Component | Description |
|---|---|
| `Button` | Variants: primary, secondary, destructive, ghost. Sizes: sm, md, lg. Loading state. |
| `Card` | Dark themed container with border and shadow |
| `Input` | Text input with label and error display |
| `Modal` | Animated overlay with backdrop blur, sizes: sm, md, lg |
| `Toast` | Animated notification system (success, error, info) |

**Design System:**
- Dark theme (gray-900 background)
- Color accents: blue (primary), green (success), red (error), orange (energy), purple (focus), amber (sleep)
- Smooth animations via Framer Motion
- Custom scrollbar styling

### 5.6 Seed Data

**Status:** Implemented (for development)

Generates 30 days of test debrief data on first load if fewer than 7 debriefs exist. Randomizes ratings, sleep, energy, focus, stress, and obstacles.

---

## 6. Current Database Schema

### Database Name: `HellWeekDB`

**Note:** The internal database name is "HellWeekDB" (legacy codename). This is a Dexie.js database using IndexedDB.

### Table: `tasks`

| Field | Type | Index | Description |
|---|---|---|---|
| `id` | `string` (UUID) | Primary key (auto-increment) | Unique task identifier |
| `title` | `string` | — | Task description |
| `completed` | `boolean` | Indexed | Completion status |
| `createdAt` | `Date` | — | Creation timestamp |
| `completedAt` | `Date \| null` | — | Completion timestamp |
| `date` | `string` (YYYY-MM-DD) | Indexed | Day the task belongs to |

### Table: `history`

| Field | Type | Index | Description |
|---|---|---|---|
| `id` | `string` (UUID) | Primary key | Unique entry identifier |
| `date` | `string` (YYYY-MM-DD) | Indexed (unique) | Date of the record |
| `completedTasks` | `number` | — | Number of tasks completed |
| `totalTasks` | `number` | — | Total tasks for the day |
| `percentage` | `number` | — | Completion percentage (0-100) |

### Table: `settings`

| Field | Type | Index | Description |
|---|---|---|---|
| `id` | `'default'` | Primary key | Always "default" (singleton) |
| `theme` | `'dark' \| 'light'` | — | UI theme preference |
| `username` | `string` | — | Display name |
| `dailyGoal` | `number` | — | Daily task goal |

### Table: `daily_debrief` (added in version 2)

| Field | Type | Index | Description |
|---|---|---|---|
| `id` | `string` (UUID) | Primary key (auto-increment) | Unique debrief identifier |
| `date` | `string` (YYYY-MM-DD) | Indexed (unique) | Day of the debrief |
| `rating` | `number` (1-10) | — | Overall day rating |
| `missionStatus` | `MissionStatus` | — | 'yes' / 'partial' / 'no' |
| `sleepHours` | `number` | — | Hours of sleep |
| `energy` | `number` (1-10) | — | Energy level |
| `focus` | `number` (1-10) | — | Focus level |
| `stress` | `number` (1-10) | — | Stress level |
| `obstacle` | `ObstacleType` | — | Primary obstacle type |
| `obstacleDescription` | `string` | — | Custom description (for 'other') |
| `reflection` | `string` | — | Free-text reflection |
| `createdAt` | `Date` | Indexed | Creation timestamp |

### Database Versioning

- **Version 1:** `tasks`, `history`, `settings` tables
- **Version 2:** Added `daily_debrief` table with unique date constraint

---

## 7. Type Definitions

### Core Types

```typescript
interface Task {
  id: string;
  title: string;
  completed: boolean;
  createdAt: Date;
  completedAt: Date | null;
  date: string; // YYYY-MM-DD
}

interface HistoryEntry {
  id: string;
  date: string;
  completedTasks: number;
  totalTasks: number;
  percentage: number;
}

interface Settings {
  id: 'default';
  theme: 'dark' | 'light';
  username: string;
  dailyGoal: number;
}

interface DailyDebrief {
  id: string;
  date: string;
  rating: number;
  missionStatus: MissionStatus;
  sleepHours: number;
  energy: number;
  focus: number;
  stress: number;
  obstacle: ObstacleType;
  obstacleDescription: string;
  reflection: string;
  createdAt: Date;
}

type MissionStatus = 'yes' | 'partial' | 'no';

type ObstacleType =
  | 'poor_sleep' | 'phone' | 'social_media' | 'family'
  | 'school' | 'work' | 'low_motivation' | 'poor_planning'
  | 'health' | 'other';

type DebriefFormData = Omit<DailyDebrief, 'id' | 'createdAt' | 'date'>;

interface CorrelationInsight {
  id: string;
  type: 'warning' | 'positive' | 'neutral';
  message: string;
}

interface WeeklyReport {
  startDate: string;
  endDate: string;
  performanceScore: number;
  missionCompletion: number;
  avgSleep: number;
  avgEnergy: number;
  avgFocus: number;
  avgStress: number;
  avgRating: number;
  mostFrequentObstacle: ObstacleType | null;
  biggestImprovement: string | null;
  needsAttention: string | null;
  recommendations: string[];
  debriefCount: number;
}

interface MonthlyReport extends WeeklyReport {
  monthLabel: string;
}
```

---

## 8. Routes

| Path | Component | Description |
|---|---|---|
| `/` | `Dashboard` | Main dashboard with greeting, progress, stats, debrief card, quick analytics, tasks |
| `/analytics` | `AnalyticsPage` | Full analytics page with charts, insights, reports |

**Note:** The `Analytics` (legacy), `Reports`, and `DebriefHistory` pages exist in the codebase but are not currently routed in `App.tsx`.

---

## 9. Custom Hooks

| Hook | Purpose | Returns |
|---|---|---|
| `useTodayTasks` | CRUD for today's tasks | tasks, loading, addTask, toggleTask, removeTask, editTask, refresh |
| `useHistory` | Load and compute history stats | history, loading, getDayStatus, calculateStats, refresh |
| `useSettings` | Read/write user settings | settings, loading, updateSettings |
| `useDebrief` | Debrief CRUD and streak | todayDebrief, allDebriefs, streak, loading, submitDebrief, getRange, refresh |
| `useToast` | Toast notification system | toasts, addToast, removeToast, success, error, info |
| `useAnalytics` | Full analytics data loading | loading, error, disciplineScore, streak, avgMetrics, insights, weeklyReport, chart data, obstacles, refreshWithPeriod |

---

## 10. Planned Features

### 10.1 Enhanced Daily Debrief

The debrief system is functional but will be enhanced with:
- More granular obstacle tracking
- Time-of-day logging
- Mood tracking integration
- Custom question creation

### 10.2 Advanced Analytics

- **Correlation Engine** — Deeper statistical analysis between metrics
- **Predictive Insights** — Pattern-based predictions (without AI)
- **Custom Dashboards** — User-configurable metric views
- **Export/Import** — Data portability

### 10.3 Reports Enhancement

- **PDF Export** — Generate shareable reports
- **Historical Comparisons** — Month-over-month, quarter-over-quarter
- **Goal Tracking** — Compare actual vs. target metrics

### 10.4 Additional Features

- **Calendar View** — Visual day-by-day performance grid
- **Themes** — Light mode support (settings already exist)
- **Notifications** — Reminders for debrief completion
- **Data Backup** — Local export/import functionality
- **Mobile Responsive** — Optimized mobile layout

---

## 11. Product Vision

### What EnergyOS Should Become

A **personal performance operating system** that:

1. **Measures** — Quantifies discipline, habits, and performance
2. **Analyzes** — Finds patterns in sleep, energy, focus, stress, and obstacles
3. **Insights** — Provides actionable, personalized recommendations
4. **Improves** — Helps users build better habits through data-driven self-awareness

### What EnergyOS Is NOT

- **Not another to-do app** — Tasks are "missions" with context
- **Not another habit tracker** — It tracks WHY, not just WHAT
- **Not another calendar** — It focuses on performance, not scheduling
- **Not an AI assistant** — Insights come from deterministic algorithms
- **Not a cloud service** — Data stays on the user's device

### Key Differentiators

| Feature | EnergyOS | Typical Apps |
|---|---|---|
| Offline-first | Yes | No |
| Self-reflection built-in | Yes (debriefs) | No |
| Correlation analysis | Yes | No |
| Recommendations engine | Yes (deterministic) | No |
| Data ownership | User owns all data | Vendor owns data |
| No subscriptions | Free forever | Freemium/subscription |

---

## 12. Development Rules

### Code Standards

1. **TypeScript Strict Mode** — All strict checks enabled (`noImplicitAny`, `strictNullChecks`, etc.)
2. **No Unnecessary Complexity** — Prefer simple, readable code
3. **Offline-First** — All features must work without internet
4. **No External Dependencies Without Justification** — Every dependency must serve a clear purpose
5. **Clean Architecture** — Clear separation of concerns (hooks, services, components, database)
6. **Reusable Components** — Build generic, composable UI primitives
7. **No AI Dependency** — Insights are algorithmic, not powered by external AI services

### Naming Conventions

| Element | Convention |
|---|---|
| Components | PascalCase (`Dashboard`, `TaskItem`) |
| Hooks | camelCase with `use` prefix (`useTodayTasks`) |
| Types/Interfaces | PascalCase (`Task`, `DailyDebrief`) |
| Files | Match component name (`Dashboard.tsx`, `useTodayTasks.ts`) |
| Database tables | snake_case (`daily_debrief`) |
| Path aliases | `@/` maps to `src/` |

### Styling

- Tailwind CSS utility classes
- Dark theme (gray-900 base)
- Framer Motion for animations
- No CSS modules or styled-components
- Consistent color palette (blue=primary, green=success, red=error, orange=energy, purple=focus, amber=sleep)

---

## 13. AI Assistant Instructions

### When Helping with EnergyOS

1. **Respect the current architecture** — Do not restructure folders or rename files without explicit request
2. **Do not rewrite existing systems** — Extend, don't replace
3. **Understand that offline-first is intentional** — Do not suggest cloud databases, Firebase, Supabase, etc.
4. **Do not suggest expensive services** — Prefer free, local, and open-source solutions
5. **Avoid adding AI features unless explicitly requested** — The product intentionally avoids AI dependencies
6. **Prefer free solutions** — No paid APIs, no subscriptions
7. **Prioritize simplicity and maintainability** — Avoid over-engineering
8. **Follow existing code patterns** — Match the style of existing hooks, components, and services
9. **Use the existing UI component library** — Button, Card, Input, Modal, Toast are available
10. **Keep TypeScript strict** — No `any` types, proper error handling
11. **Test against the database schema** — All data must persist in IndexedDB
12. **Maintain Portuguese where it exists** — Some UI text is in Portuguese (legacy); new code should use English

### Common Pitfalls to Avoid

- Do not add `fetch()` calls to external APIs
- Do not introduce state management libraries beyond what exists (Zustand is available)
- Do not change the database schema without understanding migration implications
- Do not remove the seed data system (it's useful for development)
- Do not suggest switching from Dexie/IndexedDB to other storage solutions

---

## 14. Current Project Status

### Completion Estimate: ~60%

### Completed Phases

| Phase | Status | Details |
|---|---|---|
| Project Setup | ✅ Complete | Vite + React + TypeScript + Tailwind |
| Database Layer | ✅ Complete | Dexie with 4 tables, full CRUD |
| Task Management | ✅ Complete | Create, edit, complete, delete with validation |
| Daily Debrief | ✅ Complete | 8-step questionnaire with all input types |
| Basic Analytics | ✅ Complete | Charts, metrics, insights, obstacle analysis |
| Reports | ✅ Complete | Weekly and monthly with recommendations |
| UI Component System | ✅ Complete | Button, Card, Input, Modal, Toast |
| Desktop Support | ✅ Complete | Tauri v2 configuration |
| Routing | ✅ Complete | Dashboard and Analytics routes |
| Seed Data | ✅ Complete | 30-day test data generator |

### In Progress / Partially Implemented

| Feature | Status | Details |
|---|---|---|
| Analytics Page | ⚠️ Two versions | `Analytics.tsx` (legacy) and `AnalyticsPage.tsx` (current) both exist |
| Reports Page | ⚠️ Not routed | `Reports.tsx` exists but not in `App.tsx` routes |
| Debrief History | ⚠️ Not routed | `DebriefHistory.tsx` exists but not in `App.tsx` routes |
| Settings UI | ⚠️ No UI | Settings hook exists but no settings page |
| Light Theme | ⚠️ No UI | Settings support it but no theme switcher |

### Next Recommended Steps

1. **Clean up routes** — Add Reports, DebriefHistory, and Settings to `App.tsx`
2. **Remove legacy `Analytics.tsx`** — Replace with `AnalyticsPage.tsx`
3. **Add Settings page** — UI for username, theme, daily goal
4. **Add Calendar view** — Visual performance grid
5. **Improve mobile responsiveness** — Test and optimize for small screens
6. **Add data export** — JSON export/import for backup
7. **Add notifications** — Browser notifications for debrief reminders
8. **Performance optimization** — Memoization, lazy loading for charts

---

## 15. Important Design Decisions

### Why IndexedDB Instead of Cloud Database

- **Privacy** — User data never leaves their device
- **Offline-first** — Works without internet connection
- **No server costs** — No hosting, no database fees
- **Speed** — Local reads are instant
- **Simplicity** — No authentication, no API keys

### Why Offline-First

- The app is personal — data should be private by default
- Many users have unreliable internet connections
- No dependency on external services means no downtime
- Data ownership is a core value

### Why No AI Initially

- Deterministic algorithms are transparent and explainable
- No API costs or rate limits
- Works offline without any cloud dependency
- Insights are reproducible and consistent
- AI can be added later as an optional enhancement

### Why Analytics Matter

- Self-awareness is the foundation of improvement
- Patterns in sleep, energy, focus, and stress are actionable
- Long-term tracking reveals behavioral trends
- Data-driven decisions beat intuition

### Why EnergyOS Is Different

- It's not about tracking tasks — it's about understanding performance
- The debrief system forces daily self-reflection
- Correlation insights reveal hidden patterns
- The user owns their data completely

---

## 16. Key Files Reference

| File | Purpose |
|---|---|
| `src/App.tsx` | Route definitions |
| `src/database/index.ts` | Database schema and all CRUD operations |
| `src/types/index.ts` | All TypeScript interfaces |
| `src/services/analyticsService.ts` | Analytics computation engine |
| `src/utils/insightsEngine.ts` | Insight generation rules |
| `src/lib/correlations.ts` | Correlation analysis and insight generation |
| `src/lib/reports.ts` | Weekly/monthly report generation |
| `src/hooks/useAnalytics.ts` | Analytics data hook |
| `src/hooks/useDebrief.ts` | Debrief data hook |
| `src/hooks/useTodayTasks.ts` | Task management hook |
| `src/components/debrief/DebriefModal.tsx` | Debrief questionnaire UI |
| `src/components/analytics/Charts.tsx` | Reusable chart components |
| `src/components/analytics/PerformanceCards.tsx` | Metric display cards |
| `src/layouts/MainLayout.tsx` | Navigation and layout wrapper |
| `src/index.css` | Global styles and theme |
| `vite.config.ts` | Build configuration |
| `tsconfig.app.json` | TypeScript strict configuration |

---

## 17. Environment Variables

No environment variables are currently required. The app is fully client-side with no external API calls.

---

## 18. Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start Vite dev server |
| `npm run build` | TypeScript check + Vite build |
| `npm run lint` | Run Oxlint |
| `npm run preview` | Preview production build |

---

## 19. Database API Reference

### Task Operations

```typescript
createTask(title: string): Promise<Task>
getTodayTasks(): Promise<Task[]>
updateTask(id: string, updates: Partial<Task>): Promise<void>
deleteTask(id: string): Promise<void>
completeTask(id: string): Promise<void>
uncompleteTask(id: string): Promise<void>
```

### History Operations

```typescript
calculateDayStats(date: string): Promise<HistoryEntry | null>
getAllHistory(): Promise<HistoryEntry[]>
```

### Settings Operations

```typescript
initializeSettings(): Promise<void>
getSettings(): Promise<Settings>
updateSettings(updates: Partial<Settings>): Promise<void>
```

### Debrief Operations

```typescript
saveDebrief(data: DebriefFormData): Promise<DailyDebrief>
getTodayDebrief(): Promise<DailyDebrief | undefined>
getDebriefByDate(date: string): Promise<DailyDebrief | undefined>
getAllDebriefs(): Promise<DailyDebrief[]>
getDebriefRange(startDate: string, endDate: string): Promise<DailyDebrief[]>
getDebriefCount(): Promise<number>
getDebriefStreak(): Promise<number>
```

---

*Last Updated: 2026-07-21*
*Generated from repository analysis.*
