import React from 'react';
import {
  Award,
  CalendarCheck,
  CheckCircle2,
  Crown,
  Flame,
  Lock,
  Sparkles,
  Target,
  Trophy,
  Zap,
} from 'lucide-react';
import { CATEGORY_STYLES, type Achievement } from '../types/task';
import type { DetailedAnalytics } from '../logic/analyticsLogic';

interface AnalyticsViewProps {
  analytics: DetailedAnalytics;
  achievements: Achievement[];
  pomodoroSessions: number;
  pomodoroMinutes: number;
}

const ACHIEVEMENT_ICONS: Record<Achievement['iconName'], React.ComponentType<{ className?: string }>> = {
  sparkles: Sparkles,
  check: CheckCircle2,
  award: Award,
  trophy: Trophy,
  flame: Flame,
  crown: Crown,
  zap: Zap,
};

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({
  analytics,
  achievements,
  pomodoroSessions,
  pomodoroMinutes,
}) => {
  const maxWeekly = Math.max(1, ...analytics.weeklySeries.map((d) => d.completed));
  const totalTasksAcrossCategories = analytics.categoryDistribution.reduce(
    (sum, item) => sum + item.total,
    0
  );

  const unlockedCount = achievements.filter((a) => a.unlocked).length;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header & Streak Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#111827] dark:text-[#F8FAFC]">
            Productivity Analytics
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Track daily execution velocity, category balance, streaks, and milestone badges.
          </p>
        </div>

        <div className="inline-flex items-center gap-3 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500/15 to-orange-500/10 border border-amber-300/60 dark:border-amber-700/50">
          <Flame className="w-5 h-5 text-[#F59E0B]" />
          <div>
            <div className="font-display text-sm font-bold tabular-nums text-[#111827] dark:text-[#F8FAFC]">
              {analytics.streakCount} Day Streak
            </div>
            <div className="text-[11px] text-slate-600 dark:text-slate-400">
              Consecutive active completion days
            </div>
          </div>
        </div>
      </div>

      {/* Key Period Metrics */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Completed Today
            </span>
            <CheckCircle2 className="w-4 h-4 text-[#22C55E]" />
          </div>
          <div className="mt-2 font-display text-2xl font-bold tabular-nums text-[#111827] dark:text-[#F8FAFC]">
            {analytics.completedToday}
          </div>
        </div>

        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Completed This Week
            </span>
            <CalendarCheck className="w-4 h-4 text-[#2563EB]" />
          </div>
          <div className="mt-2 font-display text-2xl font-bold tabular-nums text-[#111827] dark:text-[#F8FAFC]">
            {analytics.completedThisWeek}
          </div>
        </div>

        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Completed This Month
            </span>
            <Target className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="mt-2 font-display text-2xl font-bold tabular-nums text-[#111827] dark:text-[#F8FAFC]">
            {analytics.completedThisMonth}
          </div>
        </div>

        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Completion Rate
            </span>
            <span className="text-xs font-mono text-[#2563EB] dark:text-blue-400 font-semibold">
              %
            </span>
          </div>
          <div className="mt-2 font-display text-2xl font-bold tabular-nums text-[#111827] dark:text-[#F8FAFC]">
            {analytics.completionRate}%
          </div>
        </div>

        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Most Productive
            </span>
            <Award className="w-4 h-4 text-[#F59E0B]" />
          </div>
          <div className="mt-2 font-display text-lg font-bold text-[#111827] dark:text-[#F8FAFC] truncate">
            {analytics.mostProductiveCategory
              ? `${analytics.mostProductiveCategory.category} (${analytics.mostProductiveCategory.count})`
              : 'No completions yet'}
          </div>
        </div>
      </section>

      {/* Charts Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* 7-Day Weekly Velocity Chart */}
        <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="font-display text-base font-bold text-[#111827] dark:text-[#F8FAFC]">
                7-Day Completion Velocity
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Tasks completed per day over the past week
              </p>
            </div>
            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
              Focus: {pomodoroSessions} sessions ({pomodoroMinutes}m)
            </span>
          </div>

          <div className="h-52 flex items-end justify-between gap-3 pt-6">
            {analytics.weeklySeries.map((day) => {
              const heightPct = Math.round((day.completed / maxWeekly) * 100);
              return (
                <div key={day.dateKey} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                  <span className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300 font-medium">
                    {day.completed}
                  </span>
                  <div className="w-full max-w-[44px] flex-1 flex items-end bg-slate-100 dark:bg-slate-800/70 rounded-lg overflow-hidden">
                    <div
                      className="w-full rounded-t-lg bg-gradient-to-t from-[#2563EB] to-blue-400 transition-all duration-500"
                      style={{
                        height: `${day.completed > 0 ? Math.max(12, heightPct) : 4}%`,
                        opacity: day.completed > 0 ? 1 : 0.3,
                      }}
                    />
                  </div>
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {day.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Category Distribution Chart */}
        <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
          <div className="mb-4">
            <h2 className="font-display text-base font-bold text-[#111827] dark:text-[#F8FAFC]">
              Category Distribution
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
              {totalTasksAcrossCategories} total tasks across categories
            </p>
          </div>

          <div className="space-y-3">
            {analytics.categoryDistribution.map((item) => {
              const style = CATEGORY_STYLES[item.category];
              const pct =
                totalTasksAcrossCategories > 0
                  ? Math.round((item.total / totalTasksAcrossCategories) * 100)
                  : 0;
              return (
                <div key={item.category} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-2 font-medium text-slate-700 dark:text-slate-200">
                      <span
                        className="w-2.5 h-2.5 rounded-xs"
                        style={{ backgroundColor: style.hex }}
                      />
                      {item.category}
                    </span>
                    <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      {item.completed}/{item.total} done ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: style.hex,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Achievements Section */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-[#111827] dark:text-[#F8FAFC]">
              Achievement Badges
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
              {unlockedCount} of {achievements.length} milestones unlocked
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {achievements.map((ach) => {
            const Icon = ACHIEVEMENT_ICONS[ach.iconName];
            const pct = Math.round((ach.progress / ach.target) * 100);
            return (
              <div
                key={ach.id}
                className={`rounded-xl border p-4 transition-all ${
                  ach.unlocked
                    ? 'bg-white dark:bg-slate-900 border-blue-200 dark:border-blue-800/80 shadow-sm'
                    : 'bg-slate-50/70 dark:bg-slate-900/40 border-slate-200/80 dark:border-slate-800 opacity-80'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span
                    className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                      ach.unlocked
                        ? 'bg-[#2563EB] text-white shadow-sm shadow-[#2563EB]/25'
                        : 'bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </span>
                  <span
                    className={`text-[11px] font-semibold px-2 py-0.5 rounded-md ${
                      ach.unlocked
                        ? 'bg-emerald-50 dark:bg-emerald-950/60 text-[#22C55E]'
                        : 'bg-slate-200/70 dark:bg-slate-800 text-slate-500 dark:text-slate-400 inline-flex items-center gap-1'
                    }`}
                  >
                    {ach.unlocked ? (
                      'Unlocked'
                    ) : (
                      <>
                        <Lock className="w-3 h-3" /> Locked
                      </>
                    )}
                  </span>
                </div>

                <h3 className="font-display text-sm font-bold text-[#111827] dark:text-[#F8FAFC] mt-3">
                  {ach.title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  {ach.description}
                </p>

                <div className="mt-3 space-y-1">
                  <div className="flex justify-between text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    <span>Progress</span>
                    <span>
                      {ach.progress}/{ach.target}
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        ach.unlocked ? 'bg-[#22C55E]' : 'bg-[#2563EB]'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
