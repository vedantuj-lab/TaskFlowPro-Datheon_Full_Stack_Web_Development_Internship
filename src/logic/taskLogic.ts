/**
 * Task CRUD, search, filter, sort, subtask calculation, and recycle bin logic
 */

import type {
  Category,
  Priority,
  Subtask,
  Task,
  TaskFilterType,
  TaskSortType,
  TaskStatus,
  TrashedTask,
} from '../types/task';
import { getTodayKey, isOverdue, isToday, isWithinThisWeek } from '../utils/dateUtils';

export interface TaskInput {
  title: string;
  description: string;
  category: Category;
  priority: Priority;
  dueDate: string;
  favorite: boolean;
  labels: string[];
  subtasks: Subtask[];
  estimatedTime: number;
  status: TaskStatus;
}

export function createTaskObject(input: TaskInput): Task {
  const now = new Date().toISOString();
  const completed = input.status === 'Completed';
  return {
    id: `task_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    title: input.title.trim(),
    description: input.description.trim(),
    category: input.category,
    priority: input.priority,
    dueDate: input.dueDate,
    completed,
    completedAt: completed ? now : null,
    favorite: input.favorite,
    labels: [...input.labels],
    subtasks: input.subtasks.map((s) => ({ ...s })),
    createdAt: now,
    updatedAt: now,
    estimatedTime: Math.max(5, Number(input.estimatedTime) || 30),
    status: input.status,
  };
}

export function updateTaskObject(existing: Task, input: Partial<TaskInput>): Task {
  const now = new Date().toISOString();
  const nextStatus = input.status ?? existing.status;
  const nextCompleted = nextStatus === 'Completed';
  return {
    ...existing,
    ...input,
    title: input.title !== undefined ? input.title.trim() : existing.title,
    description: input.description !== undefined ? input.description.trim() : existing.description,
    completed: nextCompleted,
    completedAt: nextCompleted ? existing.completedAt || now : null,
    status: nextStatus,
    updatedAt: now,
  };
}

export function toggleTaskCompletionState(task: Task): Task {
  const now = new Date().toISOString();
  const nextCompleted = !task.completed;
  return {
    ...task,
    completed: nextCompleted,
    completedAt: nextCompleted ? now : null,
    status: nextCompleted ? 'Completed' : task.status === 'Completed' ? 'To Do' : task.status,
    updatedAt: now,
  };
}

export function getTaskSubtaskProgress(task: Task): {
  completed: number;
  total: number;
  percentage: number;
} {
  const total = task.subtasks.length;
  if (total === 0) {
    return {
      completed: task.completed ? 1 : 0,
      total: 0,
      percentage: task.completed ? 100 : 0,
    };
  }
  const completed = task.subtasks.filter((s) => s.completed).length;
  return {
    completed,
    total,
    percentage: Math.round((completed / total) * 100),
  };
}

export interface FilterCriteria {
  searchQuery: string;
  filterType: TaskFilterType;
  category: Category | 'All';
  priority: Priority | 'All';
  status: TaskStatus | 'All';
  label: string | 'All';
}

export function filterTasks(tasks: Task[], criteria: FilterCriteria): Task[] {
  const q = criteria.searchQuery.trim().toLowerCase();

  return tasks.filter((task) => {
    // Real-time search across title, description, category, labels, priority, status
    if (q) {
      const searchable = [
        task.title,
        task.description,
        task.category,
        task.priority,
        task.status,
        ...task.labels,
      ]
        .join(' ')
        .toLowerCase();
      if (!searchable.includes(q)) return false;
    }

    // Primary filter
    switch (criteria.filterType) {
      case 'active':
        if (task.completed) return false;
        break;
      case 'completed':
        if (!task.completed) return false;
        break;
      case 'overdue':
        if (!isOverdue(task.dueDate, task.completed)) return false;
        break;
      case 'today':
        if (!isToday(task.dueDate)) return false;
        break;
      case 'week':
        if (!isWithinThisWeek(task.dueDate)) return false;
        break;
      case 'favorites':
        if (!task.favorite) return false;
        break;
      case 'all':
      default:
        break;
    }

    if (criteria.category !== 'All' && task.category !== criteria.category) return false;
    if (criteria.priority !== 'All' && task.priority !== criteria.priority) return false;
    if (criteria.status !== 'All' && task.status !== criteria.status) return false;
    if (criteria.label !== 'All' && !task.labels.includes(criteria.label)) return false;

    return true;
  });
}

const PRIORITY_WEIGHT: Record<Priority, number> = {
  High: 3,
  Medium: 2,
  Low: 1,
};

export function sortTasks(tasks: Task[], sortType: TaskSortType): Task[] {
  const copy = [...tasks];
  copy.sort((a, b) => {
    switch (sortType) {
      case 'newest':
        return b.createdAt.localeCompare(a.createdAt);
      case 'oldest':
        return a.createdAt.localeCompare(b.createdAt);
      case 'priority': {
        const diff = PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
        return diff !== 0 ? diff : a.dueDate.localeCompare(b.dueDate);
      }
      case 'dueDate':
        return (a.dueDate || '9999-99-99').localeCompare(b.dueDate || '9999-99-99');
      case 'alphabetical':
        return a.title.localeCompare(b.title);
      case 'completion':
        return Number(a.completed) - Number(b.completed);
      default:
        return 0;
    }
  });
  return copy;
}

export function purgeExpiredTrash(trash: TrashedTask[], retentionDays: number): TrashedTask[] {
  const cutoffMs = Date.now() - retentionDays * 24 * 60 * 60 * 1000;
  return trash.filter((item) => {
    const deletedTime = new Date(item.deletedAt).getTime();
    return Number.isNaN(deletedTime) ? true : deletedTime >= cutoffMs;
  });
}

export function getDaysRemainingInTrash(deletedAt: string, retentionDays: number): number {
  const deletedMs = new Date(deletedAt).getTime();
  const expiresMs = deletedMs + retentionDays * 24 * 60 * 60 * 1000;
  const remaining = Math.ceil((expiresMs - Date.now()) / (24 * 60 * 60 * 1000));
  return Math.max(0, remaining);
}

export function getTodayKeySafe(): string {
  return getTodayKey();
}
