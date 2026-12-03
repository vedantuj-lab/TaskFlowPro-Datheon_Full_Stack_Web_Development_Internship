/**
 * Core domain types and constants for TaskFlow Pro
 */

export type Category =
  | 'Work'
  | 'Study'
  | 'Personal'
  | 'Fitness'
  | 'Shopping'
  | 'Projects'
  | 'Hackathon'
  | 'Others';

export type Priority = 'High' | 'Medium' | 'Low';

export type TaskStatus = 'To Do' | 'In Progress' | 'Review' | 'Completed';

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface LabelDefinition {
  name: string;
  color: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  category: Category;
  priority: Priority;
  dueDate: string; // YYYY-MM-DD
  completed: boolean;
  completedAt: string | null;
  favorite: boolean;
  labels: string[];
  subtasks: Subtask[];
  createdAt: string;
  updatedAt: string;
  estimatedTime: number; // in minutes
  status: TaskStatus;
}

export interface TrashedTask extends Task {
  deletedAt: string;
}

export type ActivePage = 'dashboard' | 'tasks' | 'calendar' | 'analytics' | 'settings';

export type TaskViewMode = 'list' | 'kanban' | 'favorites' | 'trash';

export type TaskFilterType =
  | 'all'
  | 'active'
  | 'completed'
  | 'overdue'
  | 'today'
  | 'week'
  | 'favorites';

export type TaskSortType =
  | 'newest'
  | 'oldest'
  | 'priority'
  | 'dueDate'
  | 'alphabetical'
  | 'completion';

export type ThemeMode = 'light' | 'dark';

export interface AppSettings {
  userName: string;
  userRole: string;
  autoSave: boolean;
  notificationsEnabled: boolean;
  trashRetentionDays: number;
  pomodoroFocusMinutes: number;
  pomodoroShortBreakMinutes: number;
  pomodoroLongBreakMinutes: number;
}

export interface AnalyticsSnapshot {
  totalCreatedCount: number;
  totalCompletedCount: number;
  completionDates: string[]; // YYYY-MM-DD dates when tasks were completed
  pomodoroSessionsCompleted: number;
  pomodoroFocusMinutesTotal: number;
  lastUpdated: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  unlocked: boolean;
  progress: number;
  target: number;
  iconName: 'sparkles' | 'check' | 'award' | 'trophy' | 'flame' | 'crown' | 'zap';
}

export type ToastType = 'success' | 'info' | 'warning' | 'error';

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  type: ToastType;
}

export const CATEGORIES: Category[] = [
  'Work',
  'Study',
  'Personal',
  'Fitness',
  'Shopping',
  'Projects',
  'Hackathon',
  'Others',
];

export const PRIORITIES: Priority[] = ['High', 'Medium', 'Low'];

export const TASK_STATUSES: TaskStatus[] = ['To Do', 'In Progress', 'Review', 'Completed'];

export const CATEGORY_STYLES: Record<
  Category,
  { dot: string; text: string; bg: string; hex: string }
> = {
  Work: {
    dot: 'bg-blue-600',
    text: 'text-blue-700 dark:text-blue-300',
    bg: 'bg-blue-50 dark:bg-blue-950/60',
    hex: '#2563EB',
  },
  Study: {
    dot: 'bg-indigo-600',
    text: 'text-indigo-700 dark:text-indigo-300',
    bg: 'bg-indigo-50 dark:bg-indigo-950/60',
    hex: '#4F46E5',
  },
  Personal: {
    dot: 'bg-teal-600',
    text: 'text-teal-700 dark:text-teal-300',
    bg: 'bg-teal-50 dark:bg-teal-950/60',
    hex: '#0D9488',
  },
  Fitness: {
    dot: 'bg-emerald-600',
    text: 'text-emerald-700 dark:text-emerald-300',
    bg: 'bg-emerald-50 dark:bg-emerald-950/60',
    hex: '#10B981',
  },
  Shopping: {
    dot: 'bg-amber-500',
    text: 'text-amber-700 dark:text-amber-300',
    bg: 'bg-amber-50 dark:bg-amber-950/60',
    hex: '#F59E0B',
  },
  Projects: {
    dot: 'bg-sky-600',
    text: 'text-sky-700 dark:text-sky-300',
    bg: 'bg-sky-50 dark:bg-sky-950/60',
    hex: '#0284C7',
  },
  Hackathon: {
    dot: 'bg-rose-600',
    text: 'text-rose-700 dark:text-rose-300',
    bg: 'bg-rose-50 dark:bg-rose-950/60',
    hex: '#E11D48',
  },
  Others: {
    dot: 'bg-slate-500',
    text: 'text-slate-700 dark:text-slate-300',
    bg: 'bg-slate-100 dark:bg-slate-800/80',
    hex: '#64748B',
  },
};

export const PRIORITY_STYLES: Record<
  Priority,
  { dot: string; text: string; bg: string; hex: string }
> = {
  High: {
    dot: 'bg-[#EF4444]',
    text: 'text-red-700 dark:text-red-400',
    bg: 'bg-red-50 dark:bg-red-950/50',
    hex: '#EF4444',
  },
  Medium: {
    dot: 'bg-[#F59E0B]',
    text: 'text-amber-700 dark:text-amber-400',
    bg: 'bg-amber-50 dark:bg-amber-950/50',
    hex: '#F59E0B',
  },
  Low: {
    dot: 'bg-[#22C55E]',
    text: 'text-emerald-700 dark:text-emerald-400',
    bg: 'bg-emerald-50 dark:bg-emerald-950/50',
    hex: '#22C55E',
  },
};

export const DEFAULT_LABELS: LabelDefinition[] = [
  { name: 'Urgent', color: '#EF4444' },
  { name: 'Client', color: '#2563EB' },
  { name: 'Exam', color: '#7C3AED' },
  { name: 'Placement', color: '#0D9488' },
  { name: 'Hackathon', color: '#E11D48' },
  { name: 'Personal Goal', color: '#22C55E' },
];
