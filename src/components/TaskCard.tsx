import React, { useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  Check,
  ChevronDown,
  ChevronRight,
  Clock,
  GripVertical,
  Pencil,
  Star,
  Trash2,
} from 'lucide-react';
import {
  CATEGORY_STYLES,
  PRIORITY_STYLES,
  type LabelDefinition,
  type Task,
} from '../types/task';
import { formatDuration, formatReadableDate, isOverdue } from '../utils/dateUtils';
import { getTaskSubtaskProgress } from '../logic/taskLogic';

interface TaskCardProps {
  task: Task;
  availableLabels: LabelDefinition[];
  compact?: boolean;
  draggable?: boolean;
  onDragStart?: (e: React.DragEvent<HTMLDivElement>, taskId: string) => void;
  onToggleComplete: (taskId: string) => void;
  onToggleFavorite: (taskId: string) => void;
  onToggleSubtask: (taskId: string, subtaskId: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (taskId: string) => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({
  task,
  availableLabels,
  compact = false,
  draggable = false,
  onDragStart,
  onToggleComplete,
  onToggleFavorite,
  onToggleSubtask,
  onEdit,
  onDelete,
}) => {
  const [subtasksExpanded, setSubtasksExpanded] = useState(false);
  const [justCompleted, setJustCompleted] = useState(false);

  const overdue = isOverdue(task.dueDate, task.completed);
  const catStyle = CATEGORY_STYLES[task.category];
  const prioStyle = PRIORITY_STYLES[task.priority];
  const progress = getTaskSubtaskProgress(task);

  const handleCheckboxClick = () => {
    if (!task.completed) {
      setJustCompleted(true);
      setTimeout(() => setJustCompleted(false), 300);
    }
    onToggleComplete(task.id);
  };

  return (
    <div
      draggable={draggable}
      onDragStart={(e) => onDragStart?.(e, task.id)}
      className={`group rounded-xl border bg-white dark:bg-slate-900 transition-all duration-150 ${
        justCompleted ? 'animate-task-complete' : ''
      } ${
        overdue
          ? 'border-red-300/80 dark:border-red-900/70'
          : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
      } hover:shadow-md hover:shadow-slate-900/[0.04] dark:hover:shadow-black/30 ${
        compact ? 'p-3.5' : 'p-4'
      } ${draggable ? 'cursor-grab active:cursor-grabbing' : ''}`}
    >
      <div className="flex items-start gap-3">
        {/* Drag Handle */}
        <div
          className="mt-1 text-slate-300 dark:text-slate-600 group-hover:text-slate-400 dark:group-hover:text-slate-500 shrink-0 hidden sm:block"
          title="Drag handle"
          aria-hidden="true"
        >
          <GripVertical className="w-4 h-4" />
        </div>

        {/* Completion Checkbox */}
        <button
          type="button"
          onClick={handleCheckboxClick}
          aria-label={task.completed ? `Mark "${task.title}" as incomplete` : `Mark "${task.title}" as complete`}
          className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
            task.completed
              ? 'bg-[#22C55E] border-[#22C55E] text-white'
              : 'border-slate-300 dark:border-slate-600 hover:border-[#2563EB] bg-white dark:bg-slate-800'
          }`}
        >
          {task.completed && <Check className="w-3.5 h-3.5" strokeWidth={3} />}
        </button>

        {/* Main Content (Title leads the card!) */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h3
              className={`font-display font-semibold text-sm sm:text-[15px] leading-snug break-words ${
                task.completed
                  ? 'line-through text-slate-400 dark:text-slate-500'
                  : 'text-[#111827] dark:text-[#F8FAFC]'
              }`}
            >
              {task.title}
            </h3>

            {/* Card Actions */}
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => onToggleFavorite(task.id)}
                aria-label={task.favorite ? 'Unfavorite task' : 'Favorite task'}
                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                  task.favorite
                    ? 'text-[#F59E0B]'
                    : 'text-slate-300 dark:text-slate-600 hover:text-[#F59E0B]'
                }`}
              >
                <Star className={`w-4 h-4 ${task.favorite ? 'fill-current' : ''}`} />
              </button>
              <button
                type="button"
                onClick={() => onEdit(task)}
                aria-label={`Edit task ${task.title}`}
                className="p-1.5 rounded-lg text-slate-400 hover:text-[#2563EB] hover:bg-blue-50 dark:hover:bg-blue-950/50 transition-colors cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onDelete(task.id)}
                aria-label={`Move task ${task.title} to recycle bin`}
                className="p-1.5 rounded-lg text-slate-400 hover:text-[#EF4444] hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {!compact && task.description && (
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1 line-clamp-2 leading-relaxed">
              {task.description}
            </p>
          )}

          {/* Metadata Row: Category Badge, Priority Badge, Due Date, Est Time, Status */}
          <div className="flex flex-wrap items-center gap-2 mt-2.5 text-xs">
            <span
              className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md font-medium ${catStyle.bg} ${catStyle.text}`}
            >
              <span className={`w-1.5 h-1.5 rounded-xs ${catStyle.dot}`} />
              {task.category}
            </span>

            <span
              className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md font-medium ${prioStyle.bg} ${prioStyle.text}`}
            >
              <span className={`w-1.5 h-1.5 rounded-xs ${prioStyle.dot}`} />
              {task.priority}
            </span>

            <span
              className={`inline-flex items-center gap-1 font-medium tabular-nums ${
                overdue
                  ? 'text-[#EF4444]'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              {overdue ? (
                <AlertTriangle className="w-3.5 h-3.5 text-[#EF4444]" />
              ) : (
                <Calendar className="w-3.5 h-3.5" />
              )}
              <span>{formatReadableDate(task.dueDate)}</span>
              {overdue && <span className="font-semibold">· Overdue</span>}
            </span>

            <span className="inline-flex items-center gap-1 text-slate-400 dark:text-slate-500 tabular-nums">
              <Clock className="w-3.5 h-3.5" />
              {formatDuration(task.estimatedTime)}
            </span>

            {!compact && (
              <span className="text-slate-400 dark:text-slate-500 font-medium">
                · {task.status}
              </span>
            )}
          </div>

          {/* Custom Labels */}
          {task.labels.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 mt-2">
              {task.labels.map((labelName) => {
                const def = availableLabels.find((l) => l.name === labelName);
                const color = def?.color ?? '#64748B';
                return (
                  <span
                    key={labelName}
                    className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                  >
                    <span
                      className="w-1.5 h-1.5 rounded-xs"
                      style={{ backgroundColor: color }}
                    />
                    {labelName}
                  </span>
                );
              })}
            </div>
          )}

          {/* Subtask Progress & Expandable List */}
          {task.subtasks.length > 0 && (
            <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setSubtasksExpanded((prev) => !prev)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-[#2563EB] cursor-pointer"
                >
                  {subtasksExpanded ? (
                    <ChevronDown className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronRight className="w-3.5 h-3.5" />
                  )}
                  <span className="tabular-nums">
                    Subtasks {progress.completed}/{progress.total}
                  </span>
                </button>
                <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  {progress.percentage}%
                </span>
              </div>

              <div className="mt-1.5 h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#2563EB] transition-all duration-300"
                  style={{ width: `${progress.percentage}%` }}
                />
              </div>

              {subtasksExpanded && (
                <ul className="mt-2.5 space-y-1.5">
                  {task.subtasks.map((sub) => (
                    <li key={sub.id}>
                      <label className="flex items-center gap-2 text-xs cursor-pointer py-0.5">
                        <input
                          type="checkbox"
                          checked={sub.completed}
                          onChange={() => onToggleSubtask(task.id, sub.id)}
                          className="w-3.5 h-3.5 rounded text-[#2563EB] focus:ring-[#2563EB]"
                        />
                        <span
                          className={
                            sub.completed
                              ? 'line-through text-slate-400 dark:text-slate-500'
                              : 'text-slate-700 dark:text-slate-300'
                          }
                        >
                          {sub.title}
                        </span>
                      </label>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
