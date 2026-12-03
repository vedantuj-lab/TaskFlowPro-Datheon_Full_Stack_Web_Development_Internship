/**
 * LocalStorage persistence module for TaskFlow Pro
 * Exposes reusable save/load functions for tasks, theme, settings, analytics, trash, and labels.
 */

import {
  DEFAULT_LABELS,
  type AnalyticsSnapshot,
  type AppSettings,
  type LabelDefinition,
  type Task,
  type ThemeMode,
  type TrashedTask,
} from '../types/task';
import { addDaysToKey, getTodayKey } from '../utils/dateUtils';

const KEYS = {
  TASKS: 'taskflow_pro_tasks',
  TRASH: 'taskflow_pro_trash',
  THEME: 'taskflow_pro_theme',
  SETTINGS: 'taskflow_pro_settings',
  ANALYTICS: 'taskflow_pro_analytics',
  LABELS: 'taskflow_pro_labels',
  INITIALIZED: 'taskflow_pro_initialized',
} as const;

export const DEFAULT_SETTINGS: AppSettings = {
  userName: 'Elena Vance',
  userRole: 'Product Lead',
  autoSave: true,
  notificationsEnabled: true,
  trashRetentionDays: 30,
  pomodoroFocusMinutes: 25,
  pomodoroShortBreakMinutes: 5,
  pomodoroLongBreakMinutes: 15,
};

function createStarterTasks(): Task[] {
  const now = new Date().toISOString();
  const today = getTodayKey();
  const tomorrow = addDaysToKey(1);
  const yesterday = addDaysToKey(-1);
  const twoDaysAgo = addDaysToKey(-2);
  const threeDaysLater = addDaysToKey(3);
  const fiveDaysLater = addDaysToKey(5);

  return [
    {
      id: 'task_seed_1',
      title: 'Finalize Q4 Product Roadmap & Sprint Targets',
      description:
        'Align engineering milestones with customer feedback benchmarks and confirm capacity with design leads.',
      category: 'Work',
      priority: 'High',
      dueDate: today,
      completed: false,
      completedAt: null,
      favorite: true,
      labels: ['Urgent', 'Client'],
      subtasks: [
        { id: 'sub_1a', title: 'Audit Q3 velocity metrics', completed: true },
        { id: 'sub_1b', title: 'Draft mobile release milestones', completed: true },
        { id: 'sub_1c', title: 'Share review deck with leadership', completed: false },
      ],
      createdAt: now,
      updatedAt: now,
      estimatedTime: 90,
      status: 'In Progress',
    },
    {
      id: 'task_seed_2',
      title: 'Build Interactive Portfolio Case Study Layout',
      description:
        'Refine responsive grid breakpoints, add dark mode contrast checks, and publish updated screenshots.',
      category: 'Projects',
      priority: 'Medium',
      dueDate: tomorrow,
      completed: false,
      completedAt: null,
      favorite: true,
      labels: ['Personal Goal'],
      subtasks: [
        { id: 'sub_2a', title: 'Design Navbar & Hero grid', completed: true },
        { id: 'sub_2b', title: 'Add interactive metrics table', completed: true },
        { id: 'sub_2c', title: 'Wire contact inquiry validation', completed: false },
      ],
      createdAt: now,
      updatedAt: now,
      estimatedTime: 120,
      status: 'Review',
    },
    {
      id: 'task_seed_3',
      title: 'System Design Revision: Distributed Caching',
      description:
        'Review consistent hashing, write-through vs write-behind strategies, and eviction policies.',
      category: 'Study',
      priority: 'High',
      dueDate: today,
      completed: true,
      completedAt: now,
      favorite: false,
      labels: ['Placement', 'Exam'],
      subtasks: [
        { id: 'sub_3a', title: 'Summarize Redis cluster architecture', completed: true },
        { id: 'sub_3b', title: 'Solve 2 rate-limiter case problems', completed: true },
      ],
      createdAt: now,
      updatedAt: now,
      estimatedTime: 60,
      status: 'Completed',
    },
    {
      id: 'task_seed_4',
      title: 'Hackathon Prototype: Real-Time Transit Alerts',
      description:
        'Connect live arrival feed simulator and implement accessible route status cards for mobile commuters.',
      category: 'Hackathon',
      priority: 'High',
      dueDate: threeDaysLater,
      completed: false,
      completedAt: null,
      favorite: true,
      labels: ['Hackathon', 'Urgent'],
      subtasks: [
        { id: 'sub_4a', title: 'Set up route alert state schema', completed: true },
        { id: 'sub_4b', title: 'Build commuter delay notification drawer', completed: false },
        { id: 'sub_4c', title: 'Record 90-second demo walkthrough', completed: false },
      ],
      createdAt: now,
      updatedAt: now,
      estimatedTime: 180,
      status: 'To Do',
    },
    {
      id: 'task_seed_5',
      title: '5km Tempo Run & Mobility Recovery',
      description: 'Maintain steady 4:50/km pace followed by 15 minutes of hip and ankle mobility.',
      category: 'Fitness',
      priority: 'Low',
      dueDate: today,
      completed: true,
      completedAt: new Date(Date.now() - 86400000).toISOString(),
      favorite: false,
      labels: ['Personal Goal'],
      subtasks: [
        { id: 'sub_5a', title: 'Dynamic warm-up drills', completed: true },
        { id: 'sub_5b', title: '5km tempo split tracking', completed: true },
      ],
      createdAt: now,
      updatedAt: now,
      estimatedTime: 45,
      status: 'Completed',
    },
    {
      id: 'task_seed_6',
      title: 'Submit Client Accessibility Audit Report',
      description: 'Deliver WCAG AA color contrast verification and keyboard focus order findings.',
      category: 'Work',
      priority: 'High',
      dueDate: yesterday,
      completed: false,
      completedAt: null,
      favorite: false,
      labels: ['Client', 'Urgent'],
      subtasks: [
        { id: 'sub_6a', title: 'Export contrast audit spreadsheet', completed: true },
        { id: 'sub_6b', title: 'Send executive summary PDF', completed: false },
      ],
      createdAt: now,
      updatedAt: now,
      estimatedTime: 50,
      status: 'Review',
    },
    {
      id: 'task_seed_7',
      title: 'Restock Studio Desk & Weekly Groceries',
      description: 'Pick up cold brew beans, mechanical keyboard switches, and fresh produce.',
      category: 'Shopping',
      priority: 'Low',
      dueDate: fiveDaysLater,
      completed: false,
      completedAt: null,
      favorite: false,
      labels: [],
      subtasks: [],
      createdAt: now,
      updatedAt: now,
      estimatedTime: 35,
      status: 'To Do',
    },
    {
      id: 'task_seed_8',
      title: 'Prepare Weekly Engineering Sync Agenda',
      description: 'Collect blockers across frontend and API teams and organize sprint retrospective topics.',
      category: 'Work',
      priority: 'Medium',
      dueDate: twoDaysAgo,
      completed: true,
      completedAt: new Date(Date.now() - 2 * 86400000).toISOString(),
      favorite: false,
      labels: ['Client'],
      subtasks: [],
      createdAt: now,
      updatedAt: now,
      estimatedTime: 25,
      status: 'Completed',
    },
  ];
}

function createStarterAnalytics(): AnalyticsSnapshot {
  return {
    totalCreatedCount: 8,
    totalCompletedCount: 3,
    completionDates: [addDaysToKey(-3), addDaysToKey(-2), addDaysToKey(-1), getTodayKey()],
    pomodoroSessionsCompleted: 4,
    pomodoroFocusMinutesTotal: 100,
    lastUpdated: new Date().toISOString(),
  };
}

export function saveTasks(tasks: Task[]): void {
  try {
    localStorage.setItem(KEYS.TASKS, JSON.stringify(tasks));
  } catch (err) {
    console.error('Failed to save tasks to LocalStorage:', err);
  }
}

export function loadTasks(): Task[] {
  try {
    const initialized = localStorage.getItem(KEYS.INITIALIZED);
    const raw = localStorage.getItem(KEYS.TASKS);
    if (!initialized && !raw) {
      const seed = createStarterTasks();
      localStorage.setItem(KEYS.INITIALIZED, 'true');
      saveTasks(seed);
      return seed;
    }
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error('Failed to load tasks from LocalStorage:', err);
    return [];
  }
}

export function saveTrash(trash: TrashedTask[]): void {
  try {
    localStorage.setItem(KEYS.TRASH, JSON.stringify(trash));
  } catch (err) {
    console.error('Failed to save trash:', err);
  }
}

export function loadTrash(): TrashedTask[] {
  try {
    const raw = localStorage.getItem(KEYS.TRASH);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveTheme(theme: ThemeMode): void {
  try {
    localStorage.setItem(KEYS.THEME, theme);
  } catch (err) {
    console.error('Failed to save theme:', err);
  }
}

export function loadTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(KEYS.THEME);
    if (saved === 'dark' || saved === 'light') return saved;
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    return 'light';
  } catch {
    return 'light';
  }
}

export function saveSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
  } catch (err) {
    console.error('Failed to save settings:', err);
  }
}

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(KEYS.SETTINGS);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveAnalytics(analytics: AnalyticsSnapshot): void {
  try {
    localStorage.setItem(KEYS.ANALYTICS, JSON.stringify(analytics));
  } catch (err) {
    console.error('Failed to save analytics:', err);
  }
}

export function loadAnalytics(): AnalyticsSnapshot {
  try {
    const raw = localStorage.getItem(KEYS.ANALYTICS);
    if (!raw) {
      const seed = createStarterAnalytics();
      saveAnalytics(seed);
      return seed;
    }
    return { ...createStarterAnalytics(), ...JSON.parse(raw) };
  } catch {
    return createStarterAnalytics();
  }
}

export function saveLabels(labels: LabelDefinition[]): void {
  try {
    localStorage.setItem(KEYS.LABELS, JSON.stringify(labels));
  } catch (err) {
    console.error('Failed to save labels:', err);
  }
}

export function loadLabels(): LabelDefinition[] {
  try {
    const raw = localStorage.getItem(KEYS.LABELS);
    if (!raw) {
      saveLabels(DEFAULT_LABELS);
      return DEFAULT_LABELS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_LABELS;
  } catch {
    return DEFAULT_LABELS;
  }
}

export function resetAllApplicationData(): void {
  try {
    Object.values(KEYS).forEach((k) => localStorage.removeItem(k));
    localStorage.setItem(KEYS.INITIALIZED, 'true');
    saveTasks([]);
    saveTrash([]);
    saveSettings(DEFAULT_SETTINGS);
    saveLabels(DEFAULT_LABELS);
    saveAnalytics({
      totalCreatedCount: 0,
      totalCompletedCount: 0,
      completionDates: [],
      pomodoroSessionsCompleted: 0,
      pomodoroFocusMinutesTotal: 0,
      lastUpdated: new Date().toISOString(),
    });
  } catch (err) {
    console.error('Failed to reset application data:', err);
  }
}
