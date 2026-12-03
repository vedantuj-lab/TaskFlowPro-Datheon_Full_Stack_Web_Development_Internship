/**
 * Date utility functions for TaskFlow Pro
 */

export function toDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getTodayKey(): string {
  return toDateKey(new Date());
}

export function getTomorrowKey(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return toDateKey(d);
}

export function addDaysToKey(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return toDateKey(d);
}

export function parseDateKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function isToday(dateKey: string): boolean {
  return dateKey === getTodayKey();
}

export function isTomorrow(dateKey: string): boolean {
  return dateKey === getTomorrowKey();
}

export function isOverdue(dateKey: string, completed: boolean): boolean {
  if (completed || !dateKey) return false;
  return dateKey < getTodayKey();
}

export function isWithinThisWeek(dateKey: string): boolean {
  if (!dateKey) return false;
  const today = getTodayKey();
  const weekEnd = addDaysToKey(6);
  return dateKey >= today && dateKey <= weekEnd;
}

export function isUpcoming(dateKey: string): boolean {
  if (!dateKey) return false;
  return dateKey > getTomorrowKey();
}

export function formatReadableDate(dateKey: string): string {
  if (!dateKey) return 'No date';
  if (isToday(dateKey)) return 'Today';
  if (isTomorrow(dateKey)) return 'Tomorrow';
  const yesterday = addDaysToKey(-1);
  if (dateKey === yesterday) return 'Yesterday';

  const date = parseDateKey(dateKey);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: date.getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined,
  });
}

export function formatDuration(minutes: number): string {
  if (!minutes || minutes <= 0) return '0m';
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hrs === 0) return `${mins}m`;
  if (mins === 0) return `${hrs}h`;
  return `${hrs}h ${mins}m`;
}

export function getMonthGridDays(year: number, monthIndex: number): {
  dateKey: string;
  dayNumber: number;
  inCurrentMonth: boolean;
}[] {
  const firstDay = new Date(year, monthIndex, 1);
  const startDayOfWeek = firstDay.getDay(); // 0 (Sun) - 6 (Sat)
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const prevMonthDays = new Date(year, monthIndex, 0).getDate();

  const cells: { dateKey: string; dayNumber: number; inCurrentMonth: boolean }[] = [];

  for (let i = startDayOfWeek - 1; i >= 0; i--) {
    const d = new Date(year, monthIndex - 1, prevMonthDays - i);
    cells.push({
      dateKey: toDateKey(d),
      dayNumber: prevMonthDays - i,
      inCurrentMonth: false,
    });
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const d = new Date(year, monthIndex, day);
    cells.push({
      dateKey: toDateKey(d),
      dayNumber: day,
      inCurrentMonth: true,
    });
  }

  const remaining = 42 - cells.length;
  for (let day = 1; day <= remaining; day++) {
    const d = new Date(year, monthIndex + 1, day);
    cells.push({
      dateKey: toDateKey(d),
      dayNumber: day,
      inCurrentMonth: false,
    });
  }

  return cells;
}

export function getLastNDaysKeys(days: number): string[] {
  const list: string[] = [];
  for (let i = days - 1; i >= 0; i--) {
    list.push(addDaysToKey(-i));
  }
  return list;
}
