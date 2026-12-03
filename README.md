# TaskFlow Pro — Dynamic Task Manager & Productivity Tracker

TaskFlow Pro is a responsive task management and productivity tracking web application built with React, TypeScript, Tailwind CSS, and browser LocalStorage persistence. No backend or external database is required—all tasks, settings, analytics, streaks, themes, and recycle bin records persist locally across browser sessions.

## Features

- **Workspace Dashboard**: Tracks Total Tasks, Completed Tasks, Pending Tasks, Overdue Tasks, Today's Tasks, Completion Rate, and Productivity Score alongside linear and circular progress indicators.
- **Complete Task CRUD**: Create, read, update, and delete tasks with validation (required title and due date), estimated duration, favorite pinning, custom color-coded labels, and unlimited nested subtasks with automatic completion percentages.
- **Multiple Views**:
  - **List View**: Detailed task cards with inline subtask expansion, category badges, priority indicators (`High`, `Medium`, `Low`), and overdue warnings.
  - **Kanban Board**: Drag-and-drop columns (`To Do`, `In Progress`, `Review`, `Completed`) with column-level quick add.
  - **Favorites View**: Dedicated view for starred high-priority tasks.
  - **Recycle Bin**: Soft-deleted tasks with configurable retention period, one-click restore, and permanent delete.
- **Search, Filter & Sort**: Real-time search across titles, descriptions, categories, labels, priorities, and statuses, paired with multi-criteria filtering (`All`, `Active`, `Completed`, `Overdue`, `Today`, `This Week`, `Favorites`, Category, Priority, Status, Label) and 6 sorting modes.
- **Schedule Calendar**: Monthly calendar grid displaying task deadlines with an interactive side agenda drawer for any selected date.
- **Pomodoro Focus Timer**: Built-in `25m Focus`, `5m Break`, and `15m Long Break` timer (customizable in Settings) with Start, Pause, Reset, audio completion chime, and session statistics.
- **Productivity Analytics & Gamification**: Tracks daily, weekly, and monthly completions, 7-day velocity chart, category distribution, consecutive-day completion streaks, most productive category, and 7 unlockable achievement badges.
- **Data Portability & Themes**: Light and Dark mode persistence, animated toast notifications, JSON and CSV export/import, and full application data reset.

## Keyboard Shortcuts

- `Enter` (in dashboard quick-add or subtask input): Create task or subtask immediately
- `Ctrl + N` / `Cmd + N`: Open New Task modal
- `Ctrl + F` / `Cmd + F`: Focus global search bar
- `Ctrl + S` / `Cmd + S`: Save task modal or sync workspace snapshot to LocalStorage
- `Escape`: Close active task modal

## Project Structure

```text
src/
├── types/
│   └── task.ts               # Core domain types, category/priority color tokens, default labels
├── storage/
│   └── localStorage.ts       # Reusable save/load functions for tasks, trash, theme, settings, analytics, labels
├── logic/
│   ├── taskLogic.ts          # CRUD helpers, filtering, searching, sorting, subtask math, trash retention
│   ├── analyticsLogic.ts     # Dashboard KPIs, streak tracking, weekly/category analytics, achievements
│   └── themeLogic.ts         # Light/Dark document theme sync & persistence
├── utils/
│   ├── dateUtils.ts          # Date formatting, overdue/today/week checks, monthly calendar grid builder
│   └── exportImport.ts       # JSON and CSV export downloaders and import parsers
└── components/
    ├── Navbar.tsx            # Responsive top navigation bar, search, theme toggle, user profile
    ├── DashboardView.tsx     # KPI cards, overall progress ring/bar, Pomodoro widget, priority queues
    ├── TasksView.tsx         # List View, Drag-and-Drop Kanban Board, Favorites, Recycle Bin, filters
    ├── TaskCard.tsx          # Task card with checkbox, metadata, labels, expandable subtasks, actions
    ├── TaskModal.tsx         # Create/Edit task modal with validation, custom labels, and subtask builder
    ├── CalendarView.tsx      # Monthly visual calendar and selected-date task agenda
    ├── AnalyticsView.tsx     # Velocity charts, category breakdown, streak banner, achievement badges
    ├── PomodoroWidget.tsx    # Focus timer modes, controls, and session metrics
    ├── SettingsView.tsx      # Profile, theme, timer/retention settings, JSON/CSV import/export, reset
    └── ToastContainer.tsx    # Animated toast notification stack
```

## Getting Started

1. **Install dependencies**:
   ```bash
   npm install
   ```
2. **Start the development server**:
   ```bash
   npm run dev
   ```
3. **Build for production**:
   ```bash
   npm run build
   ```
4. **Type-check**:
   ```bash
   npm run lint
   ```
