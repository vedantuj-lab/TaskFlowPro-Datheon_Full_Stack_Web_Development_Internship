import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  loadAnalytics,
  loadLabels,
  loadSettings,
  loadTasks,
  loadTrash,
  resetAllApplicationData,
  saveAnalytics,
  saveLabels,
  saveSettings,
  saveTasks,
  saveTrash,
} from './storage/localStorage';
import {
  createTaskObject,
  filterTasks,
  purgeExpiredTrash,
  sortTasks,
  toggleTaskCompletionState,
  updateTaskObject,
  type TaskInput,
} from './logic/taskLogic';
import {
  computeDashboardMetrics,
  computeDetailedAnalytics,
  evaluateAchievements,
} from './logic/analyticsLogic';
import { initializeTheme, switchTheme } from './logic/themeLogic';
import {
  exportTasksToCSV,
  exportTasksToJSON,
  parseCSVImport,
  parseJSONImport,
} from './utils/exportImport';
import { getTodayKey } from './utils/dateUtils';
import type {
  ActivePage,
  AnalyticsSnapshot,
  AppSettings,
  Category,
  LabelDefinition,
  Priority,
  Task,
  TaskFilterType,
  TaskSortType,
  TaskStatus,
  TaskViewMode,
  ThemeMode,
  ToastMessage,
  ToastType,
  TrashedTask,
} from './types/task';
import { Navbar } from './components/Navbar';
import { DashboardView } from './components/DashboardView';
import { TasksView } from './components/TasksView';
import { CalendarView } from './components/CalendarView';
import { AnalyticsView } from './components/AnalyticsView';
import { SettingsView } from './components/SettingsView';
import { TaskModal } from './components/TaskModal';
import { ToastContainer } from './components/ToastContainer';

export default function App() {
  const [activePage, setActivePage] = useState<ActivePage>('dashboard');
  const [theme, setTheme] = useState<ThemeMode>(() => initializeTheme());
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [tasks, setTasks] = useState<Task[]>(() => loadTasks());
  const [trashedTasks, setTrashedTasks] = useState<TrashedTask[]>(() => {
    const initialSettings = loadSettings();
    const cleaned = purgeExpiredTrash(loadTrash(), initialSettings.trashRetentionDays);
    saveTrash(cleaned);
    return cleaned;
  });
  const [analytics, setAnalytics] = useState<AnalyticsSnapshot>(() => loadAnalytics());
  const [availableLabels, setAvailableLabels] = useState<LabelDefinition[]>(() => loadLabels());

  // Task Workspace Filter / Sort / Search State
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<TaskViewMode>('list');
  const [filterType, setFilterType] = useState<TaskFilterType>('all');
  const [selectedCategory, setSelectedCategory] = useState<Category | 'All'>('All');
  const [selectedPriority, setSelectedPriority] = useState<Priority | 'All'>('All');
  const [selectedStatus, setSelectedStatus] = useState<TaskStatus | 'All'>('All');
  const [selectedLabel, setSelectedLabel] = useState<string | 'All'>('All');
  const [sortType, setSortType] = useState<TaskSortType>('newest');

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [modalDefaultDate, setModalDefaultDate] = useState<string | undefined>(undefined);
  const [modalDefaultStatus, setModalDefaultStatus] = useState<TaskStatus | undefined>(undefined);

  // Toast State
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const notify = useCallback(
    (title: string, description?: string, type: ToastType = 'success') => {
      if (!settings.notificationsEnabled) return;
      const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { id, title, description, type }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    [settings.notificationsEnabled]
  );

  // Auto-save persistence effects
  useEffect(() => {
    if (settings.autoSave) {
      saveTasks(tasks);
    }
  }, [tasks, settings.autoSave]);

  useEffect(() => {
    if (settings.autoSave) {
      saveTrash(trashedTasks);
    }
  }, [trashedTasks, settings.autoSave]);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    saveAnalytics(analytics);
  }, [analytics]);

  useEffect(() => {
    saveLabels(availableLabels);
  }, [availableLabels]);

  // Global keyboard shortcuts: Ctrl+N (New Task), Ctrl+S (Manual Save when modal is closed)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'n') {
        e.preventDefault();
        setEditingTask(null);
        setModalDefaultDate(undefined);
        setModalDefaultStatus(undefined);
        setModalOpen(true);
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's' && !modalOpen) {
        e.preventDefault();
        saveTasks(tasks);
        saveTrash(trashedTasks);
        saveAnalytics(analytics);
        notify('Workspace Saved', 'All tasks and analytics synced to LocalStorage.', 'info');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [modalOpen, tasks, trashedTasks, analytics, notify]);

  // If user types in top search bar while on dashboard/other page, keep search handy or jump to tasks if desired
  const handleSearchChange = (q: string) => {
    setSearchQuery(q);
    if (q.trim() && activePage !== 'tasks') {
      setActivePage('tasks');
    }
  };

  const handleToggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(switchTheme(next));
  };

  const handleThemeSelect = (next: ThemeMode) => {
    setTheme(switchTheme(next));
  };

  const recordCompletionAnalytics = (wasCompleted: boolean) => {
    const today = getTodayKey();
    setAnalytics((prev) => ({
      ...prev,
      totalCompletedCount: wasCompleted
        ? prev.totalCompletedCount + 1
        : prev.totalCompletedCount,
      completionDates: wasCompleted
        ? Array.from(new Set([...prev.completionDates, today]))
        : prev.completionDates,
      lastUpdated: new Date().toISOString(),
    }));
  };

  const handleSaveTask = (input: TaskInput, existingId?: string) => {
    if (existingId) {
      const target = tasks.find((t) => t.id === existingId);
      const becameCompleted = target && !target.completed && input.status === 'Completed';
      setTasks((prev) =>
        prev.map((t) => (t.id === existingId ? updateTaskObject(t, input) : t))
      );
      if (becameCompleted) recordCompletionAnalytics(true);
      notify('Task Updated', `"${input.title.trim()}" has been updated.`, 'info');
    } else {
      const newTask = createTaskObject(input);
      setTasks((prev) => [newTask, ...prev]);
      setAnalytics((prev) => ({
        ...prev,
        totalCreatedCount: prev.totalCreatedCount + 1,
        totalCompletedCount: newTask.completed
          ? prev.totalCompletedCount + 1
          : prev.totalCompletedCount,
        completionDates: newTask.completed
          ? Array.from(new Set([...prev.completionDates, getTodayKey()]))
          : prev.completionDates,
        lastUpdated: new Date().toISOString(),
      }));
      notify('Task Added', `"${newTask.title}" added to ${newTask.category}.`, 'success');
    }
  };

  const handleQuickCreateTask = (title: string) => {
    const newTask = createTaskObject({
      title,
      description: '',
      category: 'Work',
      priority: 'Medium',
      dueDate: getTodayKey(),
      favorite: false,
      labels: [],
      subtasks: [],
      estimatedTime: 30,
      status: 'To Do',
    });
    setTasks((prev) => [newTask, ...prev]);
    setAnalytics((prev) => ({
      ...prev,
      totalCreatedCount: prev.totalCreatedCount + 1,
      lastUpdated: new Date().toISOString(),
    }));
    notify('Task Added', `"${newTask.title}" scheduled for today.`, 'success');
  };

  const handleToggleComplete = (taskId: string) => {
    const target = tasks.find((t) => t.id === taskId);
    if (!target) return;
    const updated = toggleTaskCompletionState(target);
    setTasks((prev) => prev.map((t) => (t.id === taskId ? updated : t)));
    if (updated.completed) {
      recordCompletionAnalytics(true);
      notify('Task Completed', `"${updated.title}" marked complete.`, 'success');
    } else {
      notify('Task Reopened', `"${updated.title}" moved back to active.`, 'info');
    }
  };

  const handleToggleFavorite = (taskId: string) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId ? { ...t, favorite: !t.favorite, updatedAt: new Date().toISOString() } : t
      )
    );
  };

  const handleToggleSubtask = (taskId: string, subtaskId: string) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== taskId) return t;
        const nextSubtasks = t.subtasks.map((s) =>
          s.id === subtaskId ? { ...s, completed: !s.completed } : s
        );
        return {
          ...t,
          subtasks: nextSubtasks,
          updatedAt: new Date().toISOString(),
        };
      })
    );
  };

  const handleDeleteTask = (taskId: string) => {
    const target = tasks.find((t) => t.id === taskId);
    if (!target) return;
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
    setTrashedTasks((prev) => [{ ...target, deletedAt: new Date().toISOString() }, ...prev]);
    notify('Task Deleted', `"${target.title}" moved to Recycle Bin.`, 'warning');
  };

  const handleMoveTaskStatus = (taskId: string, status: TaskStatus) => {
    const target = tasks.find((t) => t.id === taskId);
    if (!target || target.status === status) return;
    const becameCompleted = !target.completed && status === 'Completed';
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? updateTaskObject(t, { status }) : t))
    );
    if (becameCompleted) {
      recordCompletionAnalytics(true);
      notify('Task Completed', `"${target.title}" moved to Completed.`, 'success');
    } else {
      notify('Task Updated', `"${target.title}" moved to ${status}.`, 'info');
    }
  };

  const handleRestoreFromTrash = (taskId: string) => {
    const item = trashedTasks.find((t) => t.id === taskId);
    if (!item) return;
    const { deletedAt: _deletedAt, ...restored } = item;
    setTrashedTasks((prev) => prev.filter((t) => t.id !== taskId));
    setTasks((prev) => [{ ...restored, updatedAt: new Date().toISOString() }, ...prev]);
    notify('Task Restored', `"${restored.title}" returned to your workspace.`, 'success');
  };

  const handlePermanentDelete = (taskId: string) => {
    setTrashedTasks((prev) => prev.filter((t) => t.id !== taskId));
    notify('Deleted Permanently', 'Task removed permanently from Recycle Bin.', 'info');
  };

  const handleEmptyTrash = () => {
    setTrashedTasks([]);
    notify('Recycle Bin Emptied', 'All trashed tasks were permanently deleted.', 'info');
  };

  const handlePomodoroComplete = (minutes: number) => {
    setAnalytics((prev) => ({
      ...prev,
      pomodoroSessionsCompleted: prev.pomodoroSessionsCompleted + 1,
      pomodoroFocusMinutesTotal: prev.pomodoroFocusMinutesTotal + minutes,
      lastUpdated: new Date().toISOString(),
    }));
    notify('Focus Session Complete', `Logged ${minutes} minutes of focused work.`, 'success');
  };

  const handleExportJSON = () => {
    exportTasksToJSON(tasks);
    notify('Task Exported', `Downloaded ${tasks.length} tasks as JSON backup.`, 'success');
  };

  const handleExportCSV = () => {
    exportTasksToCSV(tasks);
    notify('Task Exported', `Downloaded ${tasks.length} tasks as CSV spreadsheet.`, 'success');
  };

  const handleImportFile = async (file: File) => {
    try {
      const content = await file.text();
      const isCSV = file.name.toLowerCase().endsWith('.csv');
      const imported = isCSV ? parseCSVImport(content) : parseJSONImport(content);
      if (imported.length === 0) {
        notify('Import Empty', 'No valid tasks were found in that file.', 'warning');
        return;
      }
      setTasks((prev) => {
        const existingIds = new Set(prev.map((t) => t.id));
        const deduplicated = imported.map((t) =>
          existingIds.has(t.id)
            ? { ...t, id: `task_imp_${Date.now()}_${Math.random().toString(36).slice(2, 6)}` }
            : t
        );
        return [...deduplicated, ...prev];
      });
      setAnalytics((prev) => ({
        ...prev,
        totalCreatedCount: prev.totalCreatedCount + imported.length,
        lastUpdated: new Date().toISOString(),
      }));
      notify('Task Imported', `Imported ${imported.length} tasks from ${file.name}.`, 'success');
    } catch (err) {
      notify(
        'Import Failed',
        err instanceof Error ? err.message : 'Unable to parse the selected file.',
        'error'
      );
    }
  };

  const handleResetApplication = () => {
    resetAllApplicationData();
    setTasks([]);
    setTrashedTasks([]);
    setSettings(loadSettings());
    setAnalytics(loadAnalytics());
    setAvailableLabels(loadLabels());
    notify('Application Reset', 'All tasks and history have been cleared.', 'info');
  };

  // Computed derived metrics
  const dashboardMetrics = useMemo(() => computeDashboardMetrics(tasks), [tasks]);
  const detailedAnalytics = useMemo(
    () => computeDetailedAnalytics(tasks, analytics),
    [tasks, analytics]
  );
  const achievements = useMemo(
    () => evaluateAchievements(tasks, analytics, detailedAnalytics.streakCount),
    [tasks, analytics, detailedAnalytics.streakCount]
  );

  const filteredAndSortedTasks = useMemo(() => {
    const filtered = filterTasks(tasks, {
      searchQuery,
      filterType,
      category: selectedCategory,
      priority: selectedPriority,
      status: selectedStatus,
      label: selectedLabel,
    });
    return sortTasks(filtered, sortType);
  }, [
    tasks,
    searchQuery,
    filterType,
    selectedCategory,
    selectedPriority,
    selectedStatus,
    selectedLabel,
    sortType,
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-[#111827] text-[#111827] dark:text-[#F8FAFC] transition-colors duration-150">
      <Navbar
        activePage={activePage}
        onNavigate={setActivePage}
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onNewTask={() => {
          setEditingTask(null);
          setModalDefaultDate(undefined);
          setModalDefaultStatus(undefined);
          setModalOpen(true);
        }}
        userName={settings.userName}
        userRole={settings.userRole}
      />

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {activePage === 'dashboard' && (
          <DashboardView
            tasks={tasks}
            metrics={dashboardMetrics}
            streakCount={detailedAnalytics.streakCount}
            availableLabels={availableLabels}
            pomodoroFocusMinutes={settings.pomodoroFocusMinutes}
            pomodoroShortBreakMinutes={settings.pomodoroShortBreakMinutes}
            pomodoroLongBreakMinutes={settings.pomodoroLongBreakMinutes}
            pomodoroSessionsCompleted={analytics.pomodoroSessionsCompleted}
            pomodoroFocusMinutesTotal={analytics.pomodoroFocusMinutesTotal}
            onPomodoroComplete={handlePomodoroComplete}
            onQuickCreateTask={handleQuickCreateTask}
            onOpenNewModal={() => {
              setEditingTask(null);
              setModalDefaultDate(undefined);
              setModalDefaultStatus(undefined);
              setModalOpen(true);
            }}
            onNavigate={setActivePage}
            onToggleComplete={handleToggleComplete}
            onToggleFavorite={handleToggleFavorite}
            onToggleSubtask={handleToggleSubtask}
            onEditTask={(task) => {
              setEditingTask(task);
              setModalOpen(true);
            }}
            onDeleteTask={handleDeleteTask}
          />
        )}

        {activePage === 'tasks' && (
          <TasksView
            tasks={tasks}
            filteredTasks={filteredAndSortedTasks}
            trashedTasks={trashedTasks}
            trashRetentionDays={settings.trashRetentionDays}
            availableLabels={availableLabels}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            filterType={filterType}
            onFilterTypeChange={setFilterType}
            selectedCategory={selectedCategory}
            onCategoryChange={setSelectedCategory}
            selectedPriority={selectedPriority}
            onPriorityChange={setSelectedPriority}
            selectedStatus={selectedStatus}
            onStatusChange={setSelectedStatus}
            selectedLabel={selectedLabel}
            onLabelChange={setSelectedLabel}
            sortType={sortType}
            onSortChange={setSortType}
            onOpenNewModal={(defaultStatus) => {
              setEditingTask(null);
              setModalDefaultDate(undefined);
              setModalDefaultStatus(defaultStatus);
              setModalOpen(true);
            }}
            onEditTask={(task) => {
              setEditingTask(task);
              setModalOpen(true);
            }}
            onToggleComplete={handleToggleComplete}
            onToggleFavorite={handleToggleFavorite}
            onToggleSubtask={handleToggleSubtask}
            onDeleteTask={handleDeleteTask}
            onMoveTaskStatus={handleMoveTaskStatus}
            onRestoreFromTrash={handleRestoreFromTrash}
            onPermanentDelete={handlePermanentDelete}
            onEmptyTrash={handleEmptyTrash}
          />
        )}

        {activePage === 'calendar' && (
          <CalendarView
            tasks={tasks}
            availableLabels={availableLabels}
            onOpenNewModalForDate={(dateKey) => {
              setEditingTask(null);
              setModalDefaultDate(dateKey);
              setModalDefaultStatus(undefined);
              setModalOpen(true);
            }}
            onToggleComplete={handleToggleComplete}
            onToggleFavorite={handleToggleFavorite}
            onToggleSubtask={handleToggleSubtask}
            onEditTask={(task) => {
              setEditingTask(task);
              setModalOpen(true);
            }}
            onDeleteTask={handleDeleteTask}
          />
        )}

        {activePage === 'analytics' && (
          <AnalyticsView
            analytics={detailedAnalytics}
            achievements={achievements}
            pomodoroSessions={analytics.pomodoroSessionsCompleted}
            pomodoroMinutes={analytics.pomodoroFocusMinutesTotal}
          />
        )}

        {activePage === 'settings' && (
          <SettingsView
            settings={settings}
            theme={theme}
            taskCount={tasks.length}
            trashCount={trashedTasks.length}
            tasks={tasks}
            onUpdateSettings={setSettings}
            onThemeChange={handleThemeSelect}
            onExportJSON={handleExportJSON}
            onExportCSV={handleExportCSV}
            onImportFile={handleImportFile}
            onManualBackupSave={() => {
              saveTasks(tasks);
              saveTrash(trashedTasks);
              saveAnalytics(analytics);
              notify('Snapshot Saved', 'Workspace data saved to LocalStorage.', 'success');
            }}
            onResetApplication={handleResetApplication}
          />
        )}
      </main>

      <TaskModal
        isOpen={modalOpen}
        editingTask={editingTask}
        defaultDate={modalDefaultDate}
        defaultStatus={modalDefaultStatus}
        availableLabels={availableLabels}
        onCreateLabel={(lbl) => setAvailableLabels((prev) => [...prev, lbl])}
        onClose={() => {
          setModalOpen(false);
          setEditingTask(null);
        }}
        onSave={handleSaveTask}
      />

      <ToastContainer
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />
    </div>
  );
}
