---
title: "EnergyOS - Complete Software Resume"
type: "project-documentation"
tags: [energyos, react, typescript, tauri, productivity, offline-first]
created: 2026-07-21
status: active
version: 0.1.0
---

# EnergyOS - Complete Software Resume

> **Project Type:** Offline-first Personal Performance Operating System
> **Internal Codename:** hell-week (legacy, being phased out)
> **Primary Platform:** Web (React) + Desktop (Tauri v2)
> **Development Status:** Active Development

## 🎯 Executive Summary

EnergyOS is a comprehensive personal performance tracking system that goes beyond traditional task management. It measures discipline, habits, productivity, and personal growth through daily missions, self-reflection debriefs, and advanced analytics. The system is designed to help users understand **why** they succeed or fail, not just **whether** they completed tasks.

### Core Value Proposition
- **Context-Rich Tracking:** Sleep, energy, focus, stress, and obstacles analysis
- **Pattern Recognition:** Long-term behavioral trend analysis
- **Actionable Insights:** Correlation-based recommendations
- **Privacy-First:** Offline-first architecture with local data storage
- **Cross-Platform:** Web browser and native desktop application

---

## 🏗️ Technical Architecture

### Technology Stack

#### Frontend Layer
- **Framework:** React 19.2.7 with TypeScript 6.0.2 (strict mode)
- **Build Tool:** Vite 8.1.1
- **Styling:** Tailwind CSS 4.3.3 with PostCSS 8.5.20
- **State Management:** Zustand 5.0.14 (available), Dexie 4.4.4 (IndexedDB wrapper)
- **Routing:** React Router DOM 7.18.1
- **Forms:** React Hook Form 7.82.0 with Zod 4.4.3 validation
- **Charts:** Recharts 3.9.2 for data visualization
- **Animations:** Framer Motion 12.42.2
- **Icons:** Lucide React 1.25.0
- **Drag & Drop:** @dnd-kit/core 6.3.1 ecosystem

#### Desktop Layer (Tauri v2)
- **Framework:** Tauri CLI 2.11.4 with Tauri API 2.11.1
- **Backend Runtime:** Rust (via Tauri)
- **Native Features:** File system access, system notifications, desktop integration

#### Development Tools
- **Linting:** Oxlint 1.71.0, ESLint 10.7.0
- **Formatting:** Prettier 3.9.5
- **Type Checking:** TypeScript strict mode
- **Package Manager:** npm with package-lock.json

#### Data Storage
- **Primary:** IndexedDB (browser-native offline database)
- **Wrapper:** Dexie.js 4.4.4 for cleaner API
- **Cloud Integration:** Firebase 11.8.1 (for optional sync features)
- **Media Storage:** Cloudinary 2.10.0

### Architecture Pattern
- **Frontend:** Component-based React architecture with custom hooks
- **Data Layer:** Repository pattern with Dexie for IndexedDB operations
- **Business Logic:** Service layer for analytics and insights generation
- **State Management:** Local component state + Dexie reactivity + Zustand for global state

---

## 📁 Project Structure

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

## ✨ Core Features

### 1. Task Management (Missions)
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

**Key Components:**
- `TasksSection` — Main orchestrator component
- `TaskList` — Renders list with AnimatePresence
- `TaskItem` — Individual task with toggle/edit/delete
- `TaskModal` — Create/edit modal wrapper
- `TaskForm` — Form with Zod validation
- `DeleteConfirmModal` — Confirmation dialog

### 2. Daily Debrief System
**Status:** Fully implemented

The debrief is an 8-step questionnaire that captures contextual data:

| Step | Question | Input Type |
|---|---|---|
| 1 | Mission completion status | Select (All/Some/None) |
| 2 | Sleep hours | Number input (0-12) |
| 3 | Energy level | Slider (1-10) |
| 4 | Focus level | Slider (1-10) |
| 5 | Stress level | Slider (1-10) |
| 6 | Obstacles faced | Multi-select picker |
| 7 | Reflection on performance | Text input |
| 8 | Lessons learned | Text input |

**Key Components:**
- `DebriefModal` — Main orchestrator with stepper UI
- `DebriefSlider` — Reusable slider component
- `MissionStatusSelect` — Status selection dropdown
- `SleepInput` — Number input with validation
- `ObstaclePicker` — Multi-select obstacle picker
- `ReflectionInput` — Text input with character limit
- `DebriefDashboardCard` — Dashboard summary card

### 3. Analytics & Insights
**Status:** Fully implemented

**Analytics Types:**
- **Performance Trends:** Task completion rates over time
- **Correlation Analysis:** Sleep/Energy/Focus/Stress vs. task completion
- **Obstacle Analysis:** Most common obstacles and their impact
- **Weekly Reports:** 7-day performance summaries
- **Monthly Reports:** 30-day performance summaries

**Key Components:**
- `Charts` — Chart rendering with Recharts
- `Insights` — Insight display with icons
- `PerformanceCards` — Metric cards (completion rate, avg energy, etc.)
- `QuickAnalytics` — Dashboard analytics summary
- `Reports` — Weekly/monthly report views

### 4. Data Management
**Status:** Fully implemented

**Database Schema (Dexie/IndexedDB):**
- `tasks` — Daily mission entries
- `debriefs` — Daily debrief responses
- `reports` — Generated weekly/monthly reports
- `settings` — User preferences and configuration

**Key Features:**
- Automatic daily data scoping
- IndexedDB for offline storage
- Firebase integration for optional cloud sync
- Data export capabilities

---

## 🎨 User Interface

### Design Philosophy
- **Minimalist:** Clean, distraction-free interface
- **Dark-Mode First:** Optimized for dark theme
- **Responsive:** Mobile-friendly design
- **Accessible:** High contrast ratios, keyboard navigation
- **Performance:** Optimized animations with Framer Motion

### UI Components
- Base UI primitives in `src/components/ui/`
- Tailwind CSS for styling
- Lucide React for consistent iconography
- Custom animations with Framer Motion

---

## 🔧 Development Workflow

### Available Scripts
```json
{
  "dev": "vite",                    // Start development server
  "build": "tsc -b && vite build",  // Build for production
  "lint": "oxlint",                 // Run linter
  "preview": "vite preview"        // Preview production build
}
```

### Development Setup
1. Install dependencies: `npm install`
2. Start dev server: `npm run dev`
3. Build for production: `npm run build`
4. Preview production build: `npm run preview`

### Tauri Desktop Build
```bash
# Install Tauri CLI
npm install -g @tauri-apps/cli

# Development
npm run tauri dev

# Build desktop app
npm run tauri build
```

---

## 🔒 Privacy & Security

### Privacy Features
- **Offline-First:** All data stored locally in IndexedDB
- **No Tracking:** No analytics or telemetry collection
- **User-Controlled Sync:** Optional Firebase sync (user-controlled)
- **Local Processing:** All analytics computed locally

### Security Considerations
- Firebase service account stored in project (should be moved to env vars)
- Cloudinary for media storage (if needed)
- No external API dependencies for core functionality

---

## 🚀 Deployment Options

### Web Deployment
- **Static Hosting:** Vercel, Netlify, GitHub Pages
- **Node.js Hosting:** Any Node.js hosting service
- **Docker:** Containerized deployment (see Docker configuration)

### Desktop Deployment
- **Tauri Builds:** Windows, macOS, Linux installers
- **Distribution:** Direct download or app stores

---

## 📊 Performance Characteristics

### Frontend Performance
- **Build Time:** Fast with Vite
- **Bundle Size:** Optimized with code splitting
- **Runtime Performance:** React 19 with concurrent features
- **Database Performance:** IndexedDB for fast local queries

### Offline Capabilities
- **Full Offline Support:** Core features work without internet
- **Local Storage:** IndexedDB for persistent data
- **Optional Sync:** Firebase sync when online

---

## 🎯 Target Users

### Primary Users
- Individuals focused on self-improvement and discipline
- People who want to understand behavioral patterns
- Users who prefer offline-first, privacy-respecting tools
- Productivity enthusiasts who want data-driven insights

### Use Cases
- Daily task tracking with context
- Performance pattern analysis
- Self-reflection and habit improvement
- Long-term behavioral trend tracking

---

## 🔮 Future Roadmap

### Planned Features
- [ ] Advanced correlation algorithms
- [ ] Machine learning insights (local, privacy-preserving)
- [ ] Mobile app (React Native)
- [ ] Collaborative features (opt-in)
- [ ] Advanced reporting and export options
- [ ] Integration with other productivity tools
- [ ] Customizable analytics dashboards

### Technical Improvements
- [ ] Enhanced TypeScript strictness
- [ ] Performance optimization
- [ ] Enhanced accessibility features
- [ ] Comprehensive test coverage
- [ ] CI/CD pipeline setup
- [ ] Docker containerization
- [ ] Progressive Web App (PWA) support

---

## 🐛 Known Issues & Limitations

### Current Limitations
- Tauri desktop features not available in web version
- Firebase service account should be environment-based
- Limited mobile optimization
- No comprehensive test suite
- No CI/CD pipeline

### Technical Debt
- Legacy code comments and naming (hell-week codename)
- Some components need refactoring for better reusability
- Error handling could be more comprehensive
- Loading states need improvement

---

## 📚 Documentation

### Available Documentation
- `ENERGYOS_AI_CONTEXT.md` — Comprehensive AI context document
- `README.md` — Basic project information
- `package.json` — Dependencies and scripts
- Inline code comments and JSDoc

### Recommended Additions
- API documentation
- Component storybook
- Architecture diagrams
- User documentation
- Contributing guidelines

---

## 🤝 Contributing

### Development Guidelines
- Use TypeScript strict mode
- Follow existing code patterns
- Write meaningful commit messages
- Test thoroughly before committing
- Document new features and changes

### Code Style
- Prettier for formatting
- Oxlint for linting
- Conventional commits
- Clear variable and function naming

---

## 📄 License & Legal

### License
- [License information to be added]

### Third-Party Licenses
- All dependencies have their respective licenses
- Review package.json for full dependency list

---

## 📞 Support & Contact

### Project Information
- **Project Name:** EnergyOS
- **Version:** 0.1.0
- **Status:** Active Development
- **Repository:** [Local development]

### Getting Help
- Review documentation in repository
- Check existing issues (if public repository)
- Contact development team (if available)

---

## 🔗 Quick Links

### Internal Links
- [[DOCKER_SETUP.md]] — Docker setup and deployment guide
- [[Docker Configuration]] — Docker setup and deployment
- [[Development Guide]] — Development workflow and guidelines
- [[API Documentation]] — API reference (when available)
- [[Component Library]] — UI component documentation

### External Resources
- [React Documentation](https://react.dev)
- [TypeScript Documentation](https://www.typescriptlang.org)
- [Vite Documentation](https://vitejs.dev)
- [Tauri Documentation](https://tauri.app)
- [Tailwind CSS Documentation](https://tailwindcss.com)

---

## 📝 Notes

### For AI Assistants
This document provides complete context for understanding the EnergyOS project. When working on this codebase:
1. Maintain offline-first architecture
2. Follow TypeScript strict mode patterns
3. Use existing component patterns
4. Preserve privacy-first philosophy
5. Test thoroughly with IndexedDB operations

### Key Architectural Decisions
- **Offline-First:** All core functionality works without internet
- **Local Storage:** IndexedDB chosen for reliability and capacity
- **React + TypeScript:** Type safety and developer experience
- **Tauri for Desktop:** Native performance and integration
- **No External AI:** All insights generated deterministically

### Performance Targets
- < 2s initial load time
- < 100ms interaction response
- Support 1000+ tasks without performance degradation
- < 50ms database query time

---

*Last Updated: 2026-07-21*
*Document Version: 1.0*
*Maintained by: Development Team*