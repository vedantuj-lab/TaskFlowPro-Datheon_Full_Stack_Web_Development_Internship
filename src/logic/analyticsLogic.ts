/**
 * Productivity analytics, streak calculation, and achievement evaluation logic
 */

import {
  CATEGORIES,
  type Achievement,
  type AnalyticsSnapshot,
  type Category,
  type Task,
} from '../types/task';
import {
  addDaysToKey,
  getLastNDaysKeys,
  getTodayKey,
  isOverdue,
  isToday,
  toDateKey,
} from '../utils/dateUtils';

export interface DashboardMetrics {
  totalTasks: number;
  completedTasks: number;
  pendingTasks: number;
  overdueTasks: number;
  todayTasks: number;
  completionPercentage: number;
  productivityScore: number;
}

export function computeDashboardMetrics(tasks: Task[]): DashboardMetrics {
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.completed).length;
  const pendingTasks = totalTasks - completedTasks;
  const overdueTasks = tasks.filter((t) => isOverdue(t.dueDate, t.completed)).length;
  const todayTasks = tasks.filter((t) => isToday(t.dueDate)).length;
  const completionPercentage =
    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  // Weighted productivity score (0-100) based on completion rate, subtask progress, and low overdue ratio
  const avgSubtaskProgress =
    totalTasks > 0
      ? tasks.reduce((sum, t) => {
          if (t.completed) return sum + 100;
          if (t.subtasks.length === 0) return sum;
          const done = t.subtasks.filter((s) => s.completed).length;
          return sum + (done / t.subtasks.length) * 100;
        }, 0) / totalTasks
      : 0;

  const overduePenalty = totalTasks > 0 ? (overdueTasks / totalTasks) * 25 : 0;
  const rawScore = Math.round(completionPercentage * 0.7 + avgSubtaskProgress * 0.3 - overduePenalty);
  const productivityScore = Math.max(0, Math.min(100, rawScore));

  return {
    totalTasks,
    completedTasks,
    pendingTasks,
    overdueTasks,
    todayTasks,
    completionPercentage,
    productivityScore,
  };
}

export function computeStreak(completionDates: string[]): number {
  if (!completionDates.length) return 0;
  const uniqueSet = new Set(completionDates);
  const today = getTodayKey();
  const yesterday = addDaysToKey(-1);

  let cursor = uniqueSet.has(today) ? 0 : uniqueSet.has(yesterday) ? -1 : null;
  if (cursor === null) return 0;

  let streak = 0;
  while (uniqueSet.has(addDaysToKey(cursor))) {
    streak++;
    cursor--;
  }
  return streak;
}

export interface DetailedAnalytics {
  completedToday: number;
  completedThisWeek: number;
  completedThisMonth: number;
  completionRate: number;
  streakCount: number;
  mostProductiveCategory: { category: Category; count: number } | null;
  categoryDistribution: { category: Category; total: number; completed: number }[];
  weeklySeries: { dateKey: string; label: string; completed: number }[];
}

export function computeDetailedAnalytics(
  tasks: Task[],
  snapshot: AnalyticsSnapshot
): DetailedAnalytics {
  const todayKey = getTodayKey();
  const weekStartKey = addDaysToKey(-6);
  const currentMonthPrefix = todayKey.slice(0, 7); // YYYY-MM

  let completedToday = 0;
  let completedThisWeek = 0;
  let completedThisMonth = 0;

  const completedDateMap: Record<string, number> = {};

  tasks.forEach((t) => {
    if (t.completed && t.completedAt) {
      const dKey = toDateKey(new Date(t.completedAt));
      completedDateMap[dKey] = (completedDateMap[dKey] || 0) + 1;
      if (dKey === todayKey) completedToday++;
      if (dKey >= weekStartKey && dKey <= todayKey) completedThisWeek++;
      if (dKey.startsWith(currentMonthPrefix)) completedThisMonth++;
    }
  });

  const categoryDistribution = CATEGORIES.map((category) => {
    const inCat = tasks.filter((t) => t.category === category);
    return {
      category,
      total: inCat.length,
      completed: inCat.filter((t) => t.completed).length,
    };
  });

  const topCategory = [...categoryDistribution]
    .filter((c) => c.completed > 0)
    .sort((a, b) => b.completed - a.completed)[0];

  const last7Keys = getLastNDaysKeys(7);
  const weeklySeries = last7Keys.map((dateKey) => {
    const [y, m, d] = dateKey.split('-').map(Number);
    const label = new Date(y, m - 1, d).toLocaleDateString('en-US', { weekday: 'short' });
    return {
      dateKey,
      label,
      completed: completedDateMap[dateKey] || 0,
    };
  });

  const completionRate =
    tasks.length > 0
      ? Math.round((tasks.filter((t) => t.completed).length / tasks.length) * 100)
      : 0;

  // Combine current completed task dates with historical completion dates
  const allCompletionDates = Array.from(
    new Set([
      ...snapshot.completionDates,
      ...Object.keys(completedDateMap),
    ])
  );

  return {
    completedToday,
    completedThisWeek,
    completedThisMonth,
    completionRate,
    streakCount: computeStreak(allCompletionDates),
    mostProductiveCategory: topCategory
      ? { category: topCategory.category, count: topCategory.completed }
      : null,
    categoryDistribution,
    weeklySeries,
  };
}

export function evaluateAchievements(
  tasks: Task[],
  snapshot: AnalyticsSnapshot,
  streakCount: number
): Achievement[] {
  const totalCreated = Math.max(tasks.length, snapshot.totalCreatedCount);
  const completedInList = tasks.filter((t) => t.completed).length;
  const totalCompleted = Math.max(completedInList, snapshot.totalCompletedCount);
  const overdueCount = tasks.filter((t) => isOverdue(t.dueDate, t.completed)).length;
  const completionRate = tasks.length > 0 ? Math.round((completedInList / tasks.length) * 100) : 0;

  const isMaster =
    totalCompleted >= 25 &&
    streakCount >= 7 &&
    overdueCount === 0 &&
    completionRate >= 80;

  return [
    {
      id: 'first_task',
      title: 'First Task Created',
      description: 'Begin your workflow by creating your very first task.',
      unlocked: totalCreated >= 1,
      progress: Math.min(totalCreated, 1),
      target: 1,
      iconName: 'sparkles',
    },
    {
      id: 'completed_10',
      title: '10 Tasks Completed',
      description: 'Build momentum by completing 10 tasks.',
      unlocked: totalCompleted >= 10,
      progress: Math.min(totalCompleted, 10),
      target: 10,
      iconName: 'check',
    },
    {
      id: 'completed_50',
      title: '50 Tasks Completed',
      description: 'Consistent execution across 50 finished tasks.',
      unlocked: totalCompleted >= 50,
      progress: Math.min(totalCompleted, 50),
      target: 50,
      iconName: 'award',
    },
    {
      id: 'completed_100',
      title: '100 Tasks Completed',
      description: 'Century club milestone: 100 tasks delivered.',
      unlocked: totalCompleted >= 100,
      progress: Math.min(totalCompleted, 100),
      target: 100,
      iconName: 'trophy',
    },
    {
      id: 'streak_7',
      title: '7-Day Streak',
      description: 'Complete at least one task for 7 consecutive days.',
      unlocked: streakCount >= 7,
      progress: Math.min(streakCount, 7),
      target: 7,
      iconName: 'flame',
    },
    {
      id: 'streak_30',
      title: '30-Day Streak',
      description: 'Maintain an unbroken 30-day completion habit.',
      unlocked: streakCount >= 30,
      progress: Math.min(streakCount, 30),
      target: 30,
      iconName: 'crown',
    },
    {
      id: 'productivity_master',
      title: 'Productivity Master',
      description: 'Achieve 25+ completed tasks, 7-day streak, 80%+ rate, and zero overdue tasks.',
      unlocked: isMaster,
      progress: isMaster ? 1 : 0,
      target: 1,
      iconName: 'zap',
    },
  ];
}
