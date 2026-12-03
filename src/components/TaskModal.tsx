import React, { useEffect, useRef, useState } from 'react';
import { Calendar, Clock, Plus, Star, Tag, Trash2, X } from 'lucide-react';
import {
  CATEGORIES,
  PRIORITIES,
  TASK_STATUSES,
  type Category,
  type LabelDefinition,
  type Priority,
  type Subtask,
  type Task,
  type TaskStatus,
} from '../types/task';
import type { TaskInput } from '../logic/taskLogic';
import { getTodayKey } from '../utils/dateUtils';

interface TaskModalProps {
  isOpen: boolean;
  editingTask: Task | null;
  defaultDate?: string;
  defaultStatus?: TaskStatus;
  availableLabels: LabelDefinition[];
  onCreateLabel: (label: LabelDefinition) => void;
  onClose: () => void;
  onSave: (input: TaskInput, existingId?: string) => void;
}

const CUSTOM_LABEL_COLORS = ['#2563EB', '#22C55E', '#F59E0B', '#EF4444', '#7C3AED', '#0D9488'];

export const TaskModal: React.FC<TaskModalProps> = ({
  isOpen,
  editingTask,
  defaultDate,
  defaultStatus,
  availableLabels,
  onCreateLabel,
  onClose,
  onSave,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<Category>('Work');
  const [priority, setPriority] = useState<Priority>('Medium');
  const [status, setStatus] = useState<TaskStatus>('To Do');
  const [dueDate, setDueDate] = useState(getTodayKey());
  const [estimatedTime, setEstimatedTime] = useState(30);
  const [favorite, setFavorite] = useState(false);
  const [labels, setLabels] = useState<string[]>([]);
  const [subtasks, setSubtasks] = useState<Subtask[]>([]);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');
  const [newLabelName, setNewLabelName] = useState('');
  const [newLabelColor, setNewLabelColor] = useState(CUSTOM_LABEL_COLORS[0]);
  const [errors, setErrors] = useState<{ title?: string; dueDate?: string }>({});

  const titleRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    if (editingTask) {
      setTitle(editingTask.title);
      setDescription(editingTask.description);
      setCategory(editingTask.category);
      setPriority(editingTask.priority);
      setStatus(editingTask.status);
      setDueDate(editingTask.dueDate);
      setEstimatedTime(editingTask.estimatedTime);
      setFavorite(editingTask.favorite);
      setLabels(editingTask.labels);
      setSubtasks(editingTask.subtasks);
    } else {
      setTitle('');
      setDescription('');
      setCategory('Work');
      setPriority('Medium');
      setStatus(defaultStatus ?? 'To Do');
      setDueDate(defaultDate ?? getTodayKey());
      setEstimatedTime(30);
      setFavorite(false);
      setLabels([]);
      setSubtasks([]);
    }
    setNewSubtaskTitle('');
    setNewLabelName('');
    setErrors({});
    setTimeout(() => titleRef.current?.focus(), 40);
  }, [isOpen, editingTask, defaultDate, defaultStatus]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        handleSubmit();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  if (!isOpen) return null;

  const validate = (): boolean => {
    const nextErrors: { title?: string; dueDate?: string } = {};
    if (!title.trim()) {
      nextErrors.title = 'Task title is required and cannot be empty.';
    }
    if (!dueDate) {
      nextErrors.dueDate = 'Due date is required.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!validate()) return;

    onSave(
      {
        title,
        description,
        category,
        priority,
        dueDate,
        favorite,
        labels,
        subtasks,
        estimatedTime: Math.max(5, Number(estimatedTime) || 30),
        status,
      },
      editingTask?.id
    );
    onClose();
  };

  const handleAddSubtask = () => {
    const clean = newSubtaskTitle.trim();
    if (!clean) return;
    setSubtasks((prev) => [
      ...prev,
      { id: `sub_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, title: clean, completed: false },
    ]);
    setNewSubtaskTitle('');
  };

  const handleToggleLabel = (name: string) => {
    setLabels((prev) =>
      prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name]
    );
  };

  const handleAddCustomLabel = () => {
    const clean = newLabelName.trim();
    if (!clean) return;
    if (!availableLabels.some((l) => l.name.toLowerCase() === clean.toLowerCase())) {
      onCreateLabel({ name: clean, color: newLabelColor });
    }
    if (!labels.includes(clean)) {
      setLabels((prev) => [...prev, clean]);
    }
    setNewLabelName('');
  };

  const completedSubs = subtasks.filter((s) => s.completed).length;
  const subPct = subtasks.length > 0 ? Math.round((completedSubs / subtasks.length) * 100) : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl animate-scale-in">
        <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
          <h2
            id="task-modal-title"
            className="font-display text-lg font-bold text-[#111827] dark:text-[#F8FAFC]"
          >
            {editingTask ? 'Edit Task' : 'Create New Task'}
          </h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setFavorite((f) => !f)}
              aria-label={favorite ? 'Remove from favorites' : 'Mark as favorite'}
              className={`p-2 rounded-lg border transition-colors cursor-pointer ${
                favorite
                  ? 'border-amber-300 bg-amber-50 dark:bg-amber-950/40 text-[#F59E0B]'
                  : 'border-slate-200 dark:border-slate-700 text-slate-400 hover:text-amber-500'
              }`}
            >
              <Star className={`w-4 h-4 ${favorite ? 'fill-current' : ''}`} />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="p-2 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Task Title */}
          <div>
            <label
              htmlFor="task-title-input"
              className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5"
            >
              Task Title <span className="text-[#EF4444]">*</span>
            </label>
            <input
              ref={titleRef}
              id="task-title-input"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
              }}
              placeholder="e.g., Ship interactive onboarding flow"
              className={`w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border text-sm text-[#111827] dark:text-[#F8FAFC] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/40 ${
                errors.title
                  ? 'border-[#EF4444]'
                  : 'border-slate-200 dark:border-slate-700 focus:border-[#2563EB]'
              }`}
            />
            {errors.title && (
              <p className="text-xs text-[#EF4444] mt-1">{errors.title}</p>
            )}
          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="task-desc-input"
              className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5"
            >
              Description
            </label>
            <textarea
              id="task-desc-input"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add context, links, or acceptance criteria..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-sm text-[#111827] dark:text-[#F8FAFC] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/40 focus:border-[#2563EB]"
            />
          </div>

          {/* Metadata Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="task-category-select"
                className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5"
              >
                Category
              </label>
              <select
                id="task-category-select"
                value={category}
                onChange={(e) => setCategory(e.target.value as Category)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-sm text-[#111827] dark:text-[#F8FAFC] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/40"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="task-priority-select"
                className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5"
              >
                Priority
              </label>
              <select
                id="task-priority-select"
                value={priority}
                onChange={(e) => setPriority(e.target.value as Priority)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-sm text-[#111827] dark:text-[#F8FAFC] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/40"
              >
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="task-due-input"
                className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5"
              >
                Due Date <span className="text-[#EF4444]">*</span>
              </label>
              <div className="relative">
                <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="task-due-input"
                  type="date"
                  value={dueDate}
                  onChange={(e) => {
                    setDueDate(e.target.value);
                    if (errors.dueDate) setErrors((prev) => ({ ...prev, dueDate: undefined }));
                  }}
                  className={`w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border text-sm text-[#111827] dark:text-[#F8FAFC] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/40 ${
                    errors.dueDate ? 'border-[#EF4444]' : 'border-slate-200 dark:border-slate-700'
                  }`}
                />
              </div>
              {errors.dueDate && (
                <p className="text-xs text-[#EF4444] mt-1">{errors.dueDate}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="task-status-select"
                  className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5"
                >
                  Status
                </label>
                <select
                  id="task-status-select"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as TaskStatus)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-sm text-[#111827] dark:text-[#F8FAFC] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/40"
                >
                  {TASK_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="task-est-input"
                  className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5"
                >
                  Est. Time (min)
                </label>
                <div className="relative">
                  <Clock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="task-est-input"
                    type="number"
                    min={5}
                    max={1440}
                    step={5}
                    value={estimatedTime}
                    onChange={(e) => setEstimatedTime(Number(e.target.value))}
                    className="w-full pl-9 pr-2.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-sm tabular-nums text-[#111827] dark:text-[#F8FAFC] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/40"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Labels */}
          <div className="space-y-2.5 pt-1">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                <Tag className="w-4 h-4 text-slate-400" />
                Labels
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {availableLabels.map((lbl) => {
                const selected = labels.includes(lbl.name);
                return (
                  <button
                    key={lbl.name}
                    type="button"
                    onClick={() => handleToggleLabel(lbl.name)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border transition-all cursor-pointer ${
                      selected
                        ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-slate-900 dark:border-white'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-400'
                    }`}
                  >
                    <span
                      className="w-2 h-2 rounded-xs shrink-0"
                      style={{ backgroundColor: lbl.color }}
                    />
                    <span>{lbl.name}</span>
                  </button>
                );
              })}
            </div>
            <div className="flex items-center gap-2 pt-1">
              <input
                type="text"
                value={newLabelName}
                onChange={(e) => setNewLabelName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddCustomLabel();
                  }
                }}
                placeholder="Create custom label..."
                className="flex-1 px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs text-[#111827] dark:text-[#F8FAFC]"
              />
              <div className="flex items-center gap-1">
                {CUSTOM_LABEL_COLORS.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => setNewLabelColor(hex)}
                    aria-label={`Select color ${hex}`}
                    className={`w-5 h-5 rounded-md cursor-pointer transition-transform ${
                      newLabelColor === hex ? 'ring-2 ring-offset-1 ring-slate-400 scale-110' : ''
                    }`}
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={handleAddCustomLabel}
                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
              >
                Add Label
              </button>
            </div>
          </div>

          {/* Subtasks */}
          <div className="space-y-2.5 pt-2 border-t border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
                Subtasks ({completedSubs}/{subtasks.length})
              </span>
              {subtasks.length > 0 && (
                <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  {subPct}% complete
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <input
                type="text"
                value={newSubtaskTitle}
                onChange={(e) => setNewSubtaskTitle(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddSubtask();
                  }
                }}
                placeholder="Add a subtask and press Enter..."
                className="flex-1 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-sm text-[#111827] dark:text-[#F8FAFC]"
              />
              <button
                type="button"
                onClick={handleAddSubtask}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-sm font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Add
              </button>
            </div>

            {subtasks.length > 0 && (
              <ul className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                {subtasks.map((sub) => (
                  <li
                    key={sub.id}
                    className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-800"
                  >
                    <label className="flex items-center gap-2.5 flex-1 min-w-0 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={sub.completed}
                        onChange={() =>
                          setSubtasks((prev) =>
                            prev.map((item) =>
                              item.id === sub.id ? { ...item, completed: !item.completed } : item
                            )
                          )
                        }
                        className="w-4 h-4 rounded text-[#2563EB] focus:ring-[#2563EB]"
                      />
                      <span
                        className={`text-sm truncate ${
                          sub.completed
                            ? 'line-through text-slate-400 dark:text-slate-500'
                            : 'text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        {sub.title}
                      </span>
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setSubtasks((prev) => prev.filter((item) => item.id !== sub.id))
                      }
                      aria-label={`Remove subtask ${sub.title}`}
                      className="text-slate-400 hover:text-[#EF4444] p-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Modal Footer */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-200 dark:border-slate-800">
            <span className="text-xs text-slate-400 hidden sm:inline">
              Shortcut: Ctrl+S to save
            </span>
            <div className="flex items-center gap-2.5 ml-auto">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-sm font-medium border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl text-sm font-semibold bg-[#2563EB] hover:bg-blue-700 text-white shadow-sm shadow-[#2563EB]/25 transition-all cursor-pointer"
              >
                {editingTask ? 'Save Changes' : 'Create Task'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
