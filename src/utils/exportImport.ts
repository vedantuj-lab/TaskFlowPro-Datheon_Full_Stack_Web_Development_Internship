/**
 * JSON and CSV export/import utilities for TaskFlow Pro
 */

import { CATEGORIES, PRIORITIES, TASK_STATUSES, type Category, type Priority, type Subtask, type Task, type TaskStatus } from '../types/task';
import { getTodayKey } from './dateUtils';

export function triggerFileDownload(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export function exportTasksToJSON(tasks: Task[]): void {
  const payload = {
    app: 'TaskFlow Pro',
    exportedAt: new Date().toISOString(),
    count: tasks.length,
    tasks,
  };
  triggerFileDownload(
    JSON.stringify(payload, null, 2),
    `taskflow-pro-backup-${getTodayKey()}.json`,
    'application/json'
  );
}

function escapeCSV(val: string | number | boolean): string {
  const str = String(val ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportTasksToCSV(tasks: Task[]): void {
  const headers = [
    'id',
    'title',
    'description',
    'category',
    'priority',
    'status',
    'dueDate',
    'completed',
    'favorite',
    'estimatedTime',
    'labels',
    'subtasks',
    'createdAt',
    'updatedAt',
  ];

  const rows = tasks.map((t) => [
    escapeCSV(t.id),
    escapeCSV(t.title),
    escapeCSV(t.description),
    escapeCSV(t.category),
    escapeCSV(t.priority),
    escapeCSV(t.status),
    escapeCSV(t.dueDate),
    escapeCSV(t.completed),
    escapeCSV(t.favorite),
    escapeCSV(t.estimatedTime),
    escapeCSV(t.labels.join('|')),
    escapeCSV(t.subtasks.map((s) => `${s.completed ? '[x]' : '[ ]'} ${s.title}`).join(' | ')),
    escapeCSV(t.createdAt),
    escapeCSV(t.updatedAt),
  ]);

  const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  triggerFileDownload(csv, `taskflow-pro-tasks-${getTodayKey()}.csv`, 'text/csv;charset=utf-8;');
}

function normalizeCategory(value: unknown): Category {
  return CATEGORIES.includes(value as Category) ? (value as Category) : 'Others';
}

function normalizePriority(value: unknown): Priority {
  return PRIORITIES.includes(value as Priority) ? (value as Priority) : 'Medium';
}

function normalizeStatus(value: unknown, completed: boolean): TaskStatus {
  if (completed) return 'Completed';
  return TASK_STATUSES.includes(value as TaskStatus) ? (value as TaskStatus) : 'To Do';
}

export function normalizeImportedTask(raw: Record<string, unknown>): Task | null {
  const title = typeof raw.title === 'string' ? raw.title.trim() : '';
  if (!title) return null;

  const completed = Boolean(raw.completed) || raw.status === 'Completed';
  const now = new Date().toISOString();
  const subtasks: Subtask[] = Array.isArray(raw.subtasks)
    ? raw.subtasks
        .filter((s): s is Record<string, unknown> => Boolean(s) && typeof s === 'object')
        .map((s, idx) => ({
          id: typeof s.id === 'string' ? s.id : `sub_${Date.now()}_${idx}`,
          title: typeof s.title === 'string' ? s.title : 'Subtask',
          completed: Boolean(s.completed),
        }))
    : [];

  return {
    id: typeof raw.id === 'string' && raw.id.trim() ? raw.id : `task_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    title,
    description: typeof raw.description === 'string' ? raw.description : '',
    category: normalizeCategory(raw.category),
    priority: normalizePriority(raw.priority),
    dueDate: typeof raw.dueDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.dueDate) ? raw.dueDate : getTodayKey(),
    completed,
    completedAt: typeof raw.completedAt === 'string' ? raw.completedAt : completed ? now : null,
    favorite: Boolean(raw.favorite),
    labels: Array.isArray(raw.labels) ? raw.labels.filter((l): l is string => typeof l === 'string') : [],
    subtasks,
    createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : now,
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : now,
    estimatedTime: typeof raw.estimatedTime === 'number' && raw.estimatedTime > 0 ? raw.estimatedTime : 30,
    status: normalizeStatus(raw.status, completed),
  };
}

export function parseJSONImport(content: string): Task[] {
  const parsed = JSON.parse(content);
  const rawList = Array.isArray(parsed) ? parsed : Array.isArray(parsed?.tasks) ? parsed.tasks : [];
  if (!Array.isArray(rawList)) {
    throw new Error('Invalid JSON structure: expected an array of tasks.');
  }
  return rawList
    .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === 'object')
    .map(normalizeImportedTask)
    .filter((t): t is Task => t !== null);
}

function parseCSVRow(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      result.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current);
  return result;
}

export function parseCSVImport(content: string): Task[] {
  const lines = content
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) {
    throw new Error('CSV file must include a header row and at least one task row.');
  }

  const headers = parseCSVRow(lines[0]).map((h) => h.trim().toLowerCase());
  const tasks: Task[] = [];

  for (let i = 1; i < lines.length; i++) {
    const cols = parseCSVRow(lines[i]);
    const rowMap: Record<string, string> = {};
    headers.forEach((h, idx) => {
      rowMap[h] = cols[idx] ?? '';
    });

    const title = (rowMap.title || '').trim();
    if (!title) continue;

    const labelsRaw = rowMap.labels ? rowMap.labels.split('|').map((s) => s.trim()).filter(Boolean) : [];
    const subtasksRaw = rowMap.subtasks
      ? rowMap.subtasks.split('|').map((entry, idx) => {
          const trimmed = entry.trim();
          const done = trimmed.startsWith('[x]') || trimmed.startsWith('[X]');
          const cleanTitle = trimmed.replace(/^\[[xX ]\]\s*/, '').trim();
          return {
            id: `sub_csv_${Date.now()}_${i}_${idx}`,
            title: cleanTitle || `Subtask ${idx + 1}`,
            completed: done,
          };
        }).filter((s) => s.title)
      : [];

    const completed = rowMap.completed === 'true' || rowMap.status === 'Completed';
    const task = normalizeImportedTask({
      id: rowMap.id || undefined,
      title,
      description: rowMap.description || '',
      category: rowMap.category,
      priority: rowMap.priority,
      status: rowMap.status,
      dueDate: rowMap.duedate || getTodayKey(),
      completed,
      favorite: rowMap.favorite === 'true',
      estimatedTime: Number(rowMap.estimatedtime) || 30,
      labels: labelsRaw,
      subtasks: subtasksRaw,
      createdAt: rowMap.createdat || undefined,
      updatedAt: rowMap.updatedat || undefined,
    });
    if (task) tasks.push(task);
  }

  return tasks;
}
