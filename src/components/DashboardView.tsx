import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Clock,
  Flame,
  ListTodo,
  Plus,
  Star,
  Target,
  TrendingUp,
} from 'lucide-react';
import type { ActivePage, LabelDefinition, Task } from '../types/task';
import type { DashboardMetrics } from '../logic/analyticsLogic';
import {
  formatReadableDate,
  getTodayKey,
  isOverdue,
  isToday,
  isTomorrow,
  isUpcoming,
} from '../utils/dateUtils';
import { PomodoroWidget } from './PomodoroWidget';
import { TaskCard } from './TaskCard';

interface DashboardViewProps {
  tasks: Task[];
  metrics: DashboardMetrics;
  streakCount: number;
  availableLabels: LabelDefinition[];
  pomodoroFocusMinutes: number;
  pomodoroShortBreakMinutes: number;
  pomodoroLongBreakMinutes: number;
  pomodoroSessionsCompleted: number;
  pomodoroFocusMinutesTotal: number;
  onPomodoroComplete: (minutes: number) => void;
  onQuickCreateTask: (title: string) => void;
  onOpenNewModal: () => void;
  onNavigate: (page: ActivePage) => void;
  onToggleComplete: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onToggleSubtask: (taskId: string, subtaskId: string) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (id: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  tasks,
  metrics,
  streakCount,
  availableLabels,
  pomodoroFocusMinutes,
  pomodoroShortBreakMinutes,
  pomodoroLongBreakMinutes,
  pomodoroSessionsCompleted,
  pomodoroFocusMinutesTotal,
  onPomodoroComplete,
  onQuickCreateTask,
  onOpenNewModal,
  onNavigate,
  onToggleComplete,
  onToggleFavorite,
  onToggleSubtask,
  onEditTask,
  onDeleteTask,
}) => {
  const [quickTitle, setQuickTitle] = useState('');

  const handleQuickAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTitle.trim()) return;
    onQuickCreateTask(quickTitle.trim());
    setQuickTitle('');
  };

  const overdueList = tasks.filter((t) => isOverdue(t.dueDate, t.completed));
  const todayList = tasks.filter((t) => isToday(t.dueDate) && !t.completed);
  const tomorrowList = tasks.filter((t) => isTomorrow(t.dueDate) && !t.completed);
  const upcomingList = tasks.filter((t) => isUpcoming(t.dueDate) && !t.completed);
  const favoriteList = tasks.filter((t) => t.favorite && !t.completed);

  // Circular SVG progress ring math
  const radius = 48;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference - (metrics.completionPercentage / 100) * circumference;

  const kpiCards = [
    {
      label: 'Total Tasks',
      value: metrics.totalTasks,
      icon: ListTodo,
      accent: 'text-[#2563EB]',
      bg: 'bg-blue-50 dark:bg-blue-950/50',
    },
    {
      label: 'Completed Tasks',
      value: metrics.completedTasks,
      icon: CheckCircle2,
      accent: 'text-[#22C55E]',
      bg: 'bg-emerald-50 dark:bg-emerald-950/50',
    },
    {
      label: 'Pending Tasks',
      value: metrics.pendingTasks,
      icon: Clock,
      accent: 'text-slate-700 dark:text-slate-300',
      bg: 'bg-slate-100 dark:bg-slate-800',
    },
    {
      label: 'Overdue Tasks',
      value: metrics.overdueTasks,
      icon: AlertTriangle,
      accent: 'text-[#EF4444]',
      bg: 'bg-red-50 dark:bg-red-950/50',
    },
    {
      label: "Today's Tasks",
      value: metrics.todayTasks,
      icon: CalendarClock,
      accent: 'text-[#F59E0B]',
      bg: 'bg-amber-50 dark:bg-amber-950/50',
    },
    {
      label: 'Completion Rate',
      value: `${metrics.completionPercentage}%`,
      icon: Target,
      accent: 'text-[#2563EB]',
      bg: 'bg-blue-50 dark:bg-blue-950/50',
    },
    {
      label: 'Productivity Score',
      value: `${metrics.productivityScore}/100`,
      icon: TrendingUp,
      accent: 'text-[#22C55E]',
      bg: 'bg-emerald-50 dark:bg-emerald-950/50',
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header + Quick Capture */}
      <section className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111827] dark:text-[#F8FAFC]">
              Workspace Overview
            </h1>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 text-xs font-semibold tabular-nums">
              <Flame className="w-3.5 h-3.5 text-[#F59E0B]" />
              {streakCount} Day Streak
            </span>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {formatReadableDate(getTodayKey())} · {metrics.todayTasks} scheduled today,{' '}
            {metrics.overdueTasks} overdue
          </p>
        </div>

        {/* Quick Create Input (Enter = Create Task) */}
        <form onSubmit={handleQuickAdd} className="flex items-center gap-2 w-full lg:w-auto lg:min-w-[420px]">
          <input
            type="text"
            value={quickTitle}
            onChange={(e) => setQuickTitle(e.target.value)}
            placeholder="Quick add a task for today and press Enter..."
            aria-label="Quick add task title"
            className="flex-1 px-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm text-[#111827] dark:text-[#F8FAFC] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/40 focus:border-[#2563EB]"
          />
          <button
            type="submit"
            className="px-4 py-2.5 rounded-xl text-sm font-semibold bg-[#2563EB] hover:bg-blue-700 text-white shadow-sm shadow-[#2563EB]/20 transition-all whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Add</span>
          </button>
          <button
            type="button"
            onClick={onOpenNewModal}
            className="px-3.5 py-2.5 rounded-xl text-sm font-medium border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Detailed
          </button>
        </form>
      </section>

      {/* 7 Analytics KPI Cards */}
      <section aria-label="Productivity key metrics" className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3.5">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md hover:shadow-slate-900/[0.04] dark:hover:shadow-black/30"
            >
              <div className="flex items-center justify-between gap-2">
                <span className={`w-8 h-8 rounded-lg flex items-center justify-center ${card.bg} ${card.accent}`}>
                  <Icon className="w-4 h-4" />
                </span>
              </div>
              <div className="mt-3 font-display text-xl sm:text-2xl font-bold tabular-nums text-[#111827] dark:text-[#F8FAFC]">
                {card.value}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                {card.label}
              </div>
            </div>
          );
        })}
      </section>

      {/* Progress Tracking + Pomodoro Focus Timer */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Progress Overview Card */}
        <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 flex flex-col justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div className="space-y-2 flex-1">
              <h2 className="font-display text-lg font-bold text-[#111827] dark:text-[#F8FAFC]">
                Overall Completion Progress
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                <span className="font-semibold text-[#111827] dark:text-[#F8FAFC] tabular-nums">
                  {metrics.completionPercentage}% Tasks Completed
                </span>{' '}
                ({metrics.completedTasks} of {metrics.totalTasks} tasks finished)
              </p>

              {/* Linear Overall Progress Bar */}
              <div className="pt-2 space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  <span>Completion Velocity</span>
                  <span className="font-mono font-medium text-[#2563EB] dark:text-blue-400">
                    {metrics.completionPercentage}%
                  </span>
                </div>
                <div className="h-3 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#2563EB] to-[#22C55E] transition-all duration-500"
                    style={{ width: `${metrics.completionPercentage}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Circular Progress Indicator */}
            <div className="relative w-28 h-28 shrink-0 flex items-center justify-center self-center sm:self-auto">
              <svg className="w-28 h-28 -rotate-90" viewBox="0 0 112 112" aria-label={`${metrics.completionPercentage}% tasks completed`}>
                <circle
                  cx="56"
                  cy="56"
                  r={radius}
                  fill="none"
                  strokeWidth="10"
                  className="stroke-slate-100 dark:stroke-slate-800"
                />
                <circle
                  cx="56"
                  cy="56"
                  r={radius}
                  fill="none"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  className="stroke-[#2563EB] transition-all duration-500"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-display text-xl font-bold tabular-nums text-[#111827] dark:text-[#F8FAFC]">
                  {metrics.completionPercentage}%
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">Done</span>
              </div>
            </div>
          </div>

          {/* Date Schedule Summary Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <div className="p-3 rounded-xl bg-red-50/70 dark:bg-red-950/30">
              <div className="text-xs font-medium text-[#EF4444]">Overdue</div>
              <div className="font-display text-lg font-bold tabular-nums text-[#111827] dark:text-[#F8FAFC] mt-0.5">
                {overdueList.length}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-blue-50/70 dark:bg-blue-950/30">
              <div className="text-xs font-medium text-[#2563EB] dark:text-blue-400">Today</div>
              <div className="font-display text-lg font-bold tabular-nums text-[#111827] dark:text-[#F8FAFC] mt-0.5">
                {todayList.length}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-amber-50/70 dark:bg-amber-950/30">
              <div className="text-xs font-medium text-[#F59E0B]">Tomorrow</div>
              <div className="font-display text-lg font-bold tabular-nums text-[#111827] dark:text-[#F8FAFC] mt-0.5">
                {tomorrowList.length}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-slate-100/80 dark:bg-slate-800/80">
              <div className="text-xs font-medium text-slate-600 dark:text-slate-400">Upcoming</div>
              <div className="font-display text-lg font-bold tabular-nums text-[#111827] dark:text-[#F8FAFC] mt-0.5">
                {upcomingList.length}
              </div>
            </div>
          </div>
        </div>

        {/* Pomodoro Focus Timer */}
        <div className="lg:col-span-5">
          <PomodoroWidget
            focusMinutes={pomodoroFocusMinutes}
            shortBreakMinutes={pomodoroShortBreakMinutes}
            longBreakMinutes={pomodoroLongBreakMinutes}
            sessionsCompleted={pomodoroSessionsCompleted}
            totalFocusMinutes={pomodoroFocusMinutesTotal}
            onSessionComplete={onPomodoroComplete}
          />
        </div>
      </section>

      {/* Priority Action Queues: Overdue / Today & Tomorrow / Favorites */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Today & Overdue Queue */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-[#111827] dark:text-[#F8FAFC]">
              Focus Queue · Overdue & Today
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('tasks')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] dark:text-blue-400 hover:underline cursor-pointer"
            >
              <span>View all tasks</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {overdueList.length === 0 && todayList.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 dark:border-slate-800 p-8 text-center bg-white/60 dark:bg-slate-900/50">
              <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
                All caught up for today
              </p>
              <p className="text-xs text-slate-400 mt-1">
                No overdue or pending tasks scheduled for today.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {[...overdueList, ...todayList].slice(0, 5).map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  availableLabels={availableLabels}
                  compact
                  onToggleComplete={onToggleComplete}
                  onToggleFavorite={onToggleFavorite}
                  onToggleSubtask={onToggleSubtask}
                  onEdit={onEditTask}
                  onDelete={onDeleteTask}
                />
              ))}
            </div>
          )}
        </div>

        {/* Dedicated Favorites Section + Upcoming */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-[#111827] dark:text-[#F8FAFC] flex items-center gap-2">
              <Star className="w-4 h-4 text-[#F59E0B] fill-current" />
              <span>Starred Favorites</span>
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {favoriteList.length} active
            </span>
          </div>

          {favoriteList.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 dark:border-slate-800 p-8 text-center bg-white/60 dark:bg-slate-900/50">
              <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
                No favorite tasks pinned
              </p>
              <p className="text-xs text-slate-400 mt-1">
                Star high-leverage tasks to pin them here for quick access.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {favoriteList.slice(0, 5).map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  availableLabels={availableLabels}
                  compact
                  onToggleComplete={onToggleComplete}
                  onToggleFavorite={onToggleFavorite}
                  onToggleSubtask={onToggleSubtask}
                  onEdit={onEditTask}
                  onDelete={onDeleteTask}
                />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
