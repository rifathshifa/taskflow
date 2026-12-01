import { ReminderOption } from '@/types/task';

export function padZero(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

export function toLocalDateString(date: Date): string {
  return `${date.getFullYear()}-${padZero(date.getMonth() + 1)}-${padZero(date.getDate())}`;
}

export function toLocalTimeString(date: Date): string {
  return `${padZero(date.getHours())}:${padZero(date.getMinutes())}`;
}

export function parseLocalDateTime(dateStr: string, timeStr: string): Date {
  const [year, month, day] = dateStr.split('-').map(Number);
  const [hour, minute] = timeStr.split(':').map(Number);
  return new Date(year, (month || 1) - 1, day || 1, hour || 0, minute || 0, 0, 0);
}

export function getTodayString(): string {
  return toLocalDateString(new Date());
}

export function addDaysToDateString(dateStr: string, days: number): string {
  const [year, month, day] = dateStr.split('-').map(Number);
  const d = new Date(year, month - 1, day);
  d.setDate(d.getDate() + days);
  return toLocalDateString(d);
}

export function formatDisplayTime(timeStr: string): string {
  const [hStr, mStr] = timeStr.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return timeStr;
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${padZero(m)} ${period}`;
}

export function formatDisplayDate(dateStr: string): string {
  const today = getTodayString();
  const tomorrow = addDaysToDateString(today, 1);
  if (dateStr === today) return 'Today';
  if (dateStr === tomorrow) return 'Tomorrow';

  const [year, month, day] = dateStr.split('-').map(Number);
  const d = new Date(year, month - 1, day);
  return d.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export function formatFullDate(dateStr: string): string {
  const [year, month, day] = dateStr.split('-').map(Number);
  const d = new Date(year, month - 1, day);
  return d.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function computeReminderDate(
  dateStr: string,
  timeStr: string,
  reminder: ReminderOption
): Date | null {
  if (reminder === 'none') return null;
  const target = parseLocalDateTime(dateStr, timeStr);
  if (reminder === '10_min_before') {
    target.setMinutes(target.getMinutes() - 10);
  } else if (reminder === '30_min_before') {
    target.setMinutes(target.getMinutes() - 30);
  }
  return target;
}

export function getMonthDaysGrid(year: number, monthIndex: number): (string | null)[] {
  const firstDay = new Date(year, monthIndex, 1);
  const lastDay = new Date(year, monthIndex + 1, 0);
  const startWeekday = firstDay.getDay(); // 0 = Sun
  const totalDays = lastDay.getDate();

  const cells: (string | null)[] = [];
  for (let i = 0; i < startWeekday; i++) {
    cells.push(null);
  }
  for (let day = 1; day <= totalDays; day++) {
    cells.push(`${year}-${padZero(monthIndex + 1)}-${padZero(day)}`);
  }
  while (cells.length % 7 !== 0) {
    cells.push(null);
  }
  return cells;
}

export function getLast7Days(): { date: string; label: string }[] {
  const today = new Date();
  const result: { date: string; label: string }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    result.push({
      date: toLocalDateString(d),
      label: d.toLocaleDateString('en-US', { weekday: 'short' }).slice(0, 2),
    });
  }
  return result;
}

