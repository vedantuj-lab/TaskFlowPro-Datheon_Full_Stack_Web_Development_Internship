import React, { useState } from 'react';
import {
  Columns3,
  List,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Star,
  Trash2,
} from 'lucide-react';
import {
  CATEGORIES,
  PRIORITIES,
  TASK_STATUSES,
  type Category,
  type LabelDefinition,
  type Priority,
  type Task,
  type TaskFilterType,
  type TaskSortType,
  type TaskStatus,
  type TaskViewMode,
  type TrashedTask,
} from '../types/task';
import { getDaysRemainingInTrash } from '../logic/taskLogic';
import { TaskCard } from './TaskCard';

interface TasksViewProps {
  tasks: Task[];
  filteredTasks: Task[];
  trashedTasks: TrashedTask[];
  trashRetentionDays: number;
  availableLabels: LabelDefinition[];
  viewMode: TaskViewMode;
  onViewModeChange: (mode: TaskViewMode) => void;
  filterType: TaskFilterType;
  onFilterTypeChange: (f: TaskFilterType) => void;
  selectedCategory: Category | 'All';
  onCategoryChange: (c: Category | 'All') => void;
  selectedPriority: Priority | 'All';
  onPriorityChange: (p: Priority | 'All') => void;
  selectedStatus: TaskStatus | 'All';
  onStatusChange: (s: TaskStatus | 'All') => void;
  selectedLabel: string | 'All';
  onLabelChange: (l: string | 'All') => void;
  sortType: TaskSortType;
  onSortChange: (s: TaskSortType) => void;
  onOpenNewModal: (status?: TaskStatus) => void;
  onEditTask: (task: Task) => void;
  onToggleComplete: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onToggleSubtask: (taskId: string, subtaskId: string) => void;
  onDeleteTask: (id: string) => void;
  onMoveTaskStatus: (taskId: string, status: TaskStatus) => void;
  onRestoreFromTrash: (id: string) => void;
  onPermanentDelete: (id: string) => void;
  onEmptyTrash: () => void;
}

const QUICK_FILTERS: { id: TaskFilterType; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'active', label: 'Active' },
  { id: 'completed', label: 'Completed' },
  { id: 'overdue', label: 'Overdue' },
  { id: 'today', label: 'Today' },
  { id: 'week', label: 'This Week' },
  { id: 'favorites', label: 'Favorites' },
];

const KANBAN_COLUMN_META: Record<TaskStatus, { accent: string; desc: string }> = {
  'To Do': { accent: 'bg-slate-500', desc: 'Queued & planned' },
  'In Progress': { accent: 'bg-[#2563EB]', desc: 'Currently active' },
  Review: { accent: 'bg-[#F59E0B]', desc: 'Verification & polish' },
  Completed: { accent: 'bg-[#22C55E]', desc: 'Shipped & finished' },
};

export const TasksView: React.FC<TasksViewProps> = ({
  tasks,
  filteredTasks,
  trashedTasks,
  trashRetentionDays,
  availableLabels,
  viewMode,
  onViewModeChange,
  filterType,
  onFilterTypeChange,
  selectedCategory,
  onCategoryChange,
  selectedPriority,
  onPriorityChange,
  selectedStatus,
  onStatusChange,
  selectedLabel,
  onLabelChange,
  sortType,
  onSortChange,
  onOpenNewModal,
  onEditTask,
  onToggleComplete,
  onToggleFavorite,
  onToggleSubtask,
  onDeleteTask,
  onMoveTaskStatus,
  onRestoreFromTrash,
  onPermanentDelete,
  onEmptyTrash,
}) => {
  const [dragOverColumn, setDragOverColumn] = useState<TaskStatus | null>(null);
  const [draggingTaskId, setDraggingTaskId] = useState<string | null>(null);

  const favoriteTasks = filteredTasks.filter((t) => t.favorite);

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, taskId: string) => {
    setDraggingTaskId(taskId);
    e.dataTransfer.setData('text/plain', taskId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDropOnColumn = (e: React.DragEvent<HTMLDivElement>, status: TaskStatus) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('text/plain') || draggingTaskId;
    if (taskId) {
      onMoveTaskStatus(taskId, status);
    }
    setDragOverColumn(null);
    setDraggingTaskId(null);
  };

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header & View Mode Switcher */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#111827] dark:text-[#F8FAFC]">
            Task Workspace
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
            Showing {filteredTasks.length} of {tasks.length} tasks
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Segmented View Switcher */}
          <div className="inline-flex items-center p-1 rounded-xl bg-slate-100 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700">
            <button
              type="button"
              onClick={() => onViewModeChange('list')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                viewMode === 'list'
                  ? 'bg-white dark:bg-slate-900 text-[#111827] dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-[#111827] dark:hover:text-white'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>List View</span>
            </button>
            <button
              type="button"
              onClick={() => onViewModeChange('kanban')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                viewMode === 'kanban'
                  ? 'bg-white dark:bg-slate-900 text-[#111827] dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-[#111827] dark:hover:text-white'
              }`}
            >
              <Columns3 className="w-3.5 h-3.5" />
              <span>Kanban</span>
            </button>
            <button
              type="button"
              onClick={() => onViewModeChange('favorites')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                viewMode === 'favorites'
                  ? 'bg-white dark:bg-slate-900 text-[#111827] dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-[#111827] dark:hover:text-white'
              }`}
            >
              <Star className="w-3.5 h-3.5" />
              <span>Favorites</span>
            </button>
            <button
              type="button"
              onClick={() => onViewModeChange('trash')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                viewMode === 'trash'
                  ? 'bg-white dark:bg-slate-900 text-[#111827] dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-[#111827] dark:hover:text-white'
              }`}
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Recycle Bin ({trashedTasks.length})</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => onOpenNewModal()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#2563EB] hover:bg-blue-700 text-white shadow-sm cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Add Task</span>
          </button>
        </div>
      </div>

      {/* Filters & Sorting Bar (hidden in Recycle Bin) */}
      {viewMode !== 'trash' && (
        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3.5 space-y-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {QUICK_FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => onFilterTypeChange(f.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  filterType === f.id
                    ? 'bg-[#2563EB] text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Filters:
            </span>

            <select
              aria-label="Filter by category"
              value={selectedCategory}
              onChange={(e) => onCategoryChange(e.target.value as Category | 'All')}
              className="px-2.5 py-1.5 rounded-lg text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200"
            >
              <option value="All">All Categories</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by priority"
              value={selectedPriority}
              onChange={(e) => onPriorityChange(e.target.value as Priority | 'All')}
              className="px-2.5 py-1.5 rounded-lg text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200"
            >
              <option value="All">All Priorities</option>
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by status"
              value={selectedStatus}
              onChange={(e) => onStatusChange(e.target.value as TaskStatus | 'All')}
              className="px-2.5 py-1.5 rounded-lg text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200"
            >
              <option value="All">All Statuses</option>
              {TASK_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by label"
              value={selectedLabel}
              onChange={(e) => onLabelChange(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200"
            >
              <option value="All">All Labels</option>
              {availableLabels.map((l) => (
                <option key={l.name} value={l.name}>
                  {l.name}
                </option>
              ))}
            </select>

            <div className="ml-auto flex items-center gap-2">
              <label htmlFor="sort-select" className="text-xs text-slate-500 dark:text-slate-400">
                Sort:
              </label>
              <select
                id="sort-select"
                value={sortType}
                onChange={(e) => onSortChange(e.target.value as TaskSortType)}
                className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="priority">Priority (High → Low)</option>
                <option value="dueDate">Due Date</option>
                <option value="alphabetical">Alphabetical (A–Z)</option>
                <option value="completion">Completion Status</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* VIEW 1: LIST VIEW */}
      {viewMode === 'list' && (
        <div className="space-y-3">
          {filteredTasks.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 p-12 text-center bg-white/60 dark:bg-slate-900/40">
              <p className="font-display text-base font-semibold text-slate-700 dark:text-slate-200">
                No matching tasks found
              </p>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                Adjust your filters or create a new task to get started.
              </p>
              <button
                type="button"
                onClick={() => onOpenNewModal()}
                className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold bg-[#2563EB] text-white hover:bg-blue-700 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Create Task
              </button>
            </div>
          ) : (
            filteredTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                availableLabels={availableLabels}
                onToggleComplete={onToggleComplete}
                onToggleFavorite={onToggleFavorite}
                onToggleSubtask={onToggleSubtask}
                onEdit={onEditTask}
                onDelete={onDeleteTask}
              />
            ))
          )}
        </div>
      )}

      {/* VIEW 2: KANBAN BOARD */}
      {viewMode === 'kanban' && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-start">
          {TASK_STATUSES.map((colStatus) => {
            const columnTasks = filteredTasks.filter((t) => t.status === colStatus);
            const meta = KANBAN_COLUMN_META[colStatus];
            const isDragTarget = dragOverColumn === colStatus;

            return (
              <div
                key={colStatus}
                onDragOver={(e) => {
                  e.preventDefault();
                  if (dragOverColumn !== colStatus) setDragOverColumn(colStatus);
                }}
                onDragLeave={() => {
                  if (dragOverColumn === colStatus) setDragOverColumn(null);
                }}
                onDrop={(e) => handleDropOnColumn(e, colStatus)}
                className={`rounded-2xl p-3.5 min-h-[420px] border transition-all ${
                  isDragTarget
                    ? 'bg-blue-50/70 dark:bg-blue-950/30 border-[#2563EB] ring-2 ring-[#2563EB]/20'
                    : 'bg-slate-100/70 dark:bg-slate-900/60 border-slate-200/80 dark:border-slate-800'
                }`}
              >
                <div className="flex items-center justify-between mb-3 px-1">
                  <div className="flex items-center gap-2">
                    <span className={`w-2.5 h-2.5 rounded-xs ${meta.accent}`} />
                    <h2 className="font-display text-sm font-bold text-[#111827] dark:text-[#F8FAFC]">
                      {colStatus}
                    </h2>
                    <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      {columnTasks.length}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenNewModal(colStatus)}
                    aria-label={`Add task to ${colStatus}`}
                    className="p-1 rounded-lg text-slate-400 hover:text-[#2563EB] hover:bg-white dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-2.5">
                  {columnTasks.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-slate-300/80 dark:border-slate-700 p-6 text-center text-xs text-slate-400">
                      Drag a task here or click +
                    </div>
                  ) : (
                    columnTasks.map((task) => (
                      <TaskCard
                        key={task.id}
                        task={task}
                        availableLabels={availableLabels}
                        compact
                        draggable
                        onDragStart={handleDragStart}
                        onToggleComplete={onToggleComplete}
                        onToggleFavorite={onToggleFavorite}
                        onToggleSubtask={onToggleSubtask}
                        onEdit={onEditTask}
                        onDelete={onDeleteTask}
                      />
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* VIEW 3: FAVORITES SECTION */}
      {viewMode === 'favorites' && (
        <div className="space-y-3">
          {favoriteTasks.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 p-12 text-center bg-white/60 dark:bg-slate-900/40">
              <Star className="w-8 h-8 text-amber-400 mx-auto mb-2" />
              <p className="font-display text-base font-semibold text-slate-700 dark:text-slate-200">
                No favorite tasks yet
              </p>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                Click the star icon on any task to add it to your Favorites list.
              </p>
            </div>
          ) : (
            favoriteTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                availableLabels={availableLabels}
                onToggleComplete={onToggleComplete}
                onToggleFavorite={onToggleFavorite}
                onToggleSubtask={onToggleSubtask}
                onEdit={onEditTask}
                onDelete={onDeleteTask}
              />
            ))
          )}
        </div>
      )}

      {/* VIEW 4: RECYCLE BIN */}
      {viewMode === 'trash' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <div>
              <h2 className="font-display text-base font-bold text-[#111827] dark:text-[#F8FAFC]">
                Recycle Bin
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Deleted tasks are retained for {trashRetentionDays} days before automatic permanent removal.
              </p>
            </div>
            {trashedTasks.length > 0 && (
              <button
                type="button"
                onClick={onEmptyTrash}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-red-50 dark:bg-red-950/50 text-[#EF4444] hover:bg-red-100 dark:hover:bg-red-950 cursor-pointer whitespace-nowrap"
              >
                Empty Recycle Bin
              </button>
            )}
          </div>

          {trashedTasks.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 p-12 text-center bg-white/60 dark:bg-slate-900/40">
              <Trash2 className="w-8 h-8 text-slate-400 mx-auto mb-2" />
              <p className="font-display text-base font-semibold text-slate-700 dark:text-slate-200">
                Recycle Bin is empty
              </p>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                Deleted tasks appear here so you can restore them anytime.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {trashedTasks.map((item) => {
                const daysLeft = getDaysRemainingInTrash(item.deletedAt, trashRetentionDays);
                return (
                  <div
                    key={item.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
                  >
                    <div className="min-w-0">
                      <h3 className="font-display text-sm font-semibold text-[#111827] dark:text-[#F8FAFC] truncate">
                        {item.title}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                        {item.category} · {item.priority} · Auto-deletes in {daysLeft} day
                        {daysLeft === 1 ? '' : 's'}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onRestoreFromTrash(item.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-50 dark:bg-blue-950/60 text-[#2563EB] dark:text-blue-400 hover:bg-blue-100 cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Restore Task
                      </button>
                      <button
                        type="button"
                        onClick={() => onPermanentDelete(item.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-50 dark:bg-red-950/50 text-[#EF4444] hover:bg-red-100 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete Forever
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
