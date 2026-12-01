export type Priority = 'low' | 'medium' | 'high';

export type Category = 'Work' | 'Personal' | 'Health' | 'Study' | 'Errands';

export type ReminderOption = 'none' | 'at_time' | '10_min_before' | '30_min_before';

export type FilterOption = 'all' | 'pending' | 'completed' | Priority;

export type SortOption = 'time' | 'priority' | 'created';

export type ThemeMode = 'light' | 'dark' | 'system';

export interface Task {
  id: string;
  title: string;
  description: string;
  /** Local date string in YYYY-MM-DD format */
  date: string;
  /** Local 24-hour time string in HH:mm format */
  time: string;
  priority: Priority;
  category: Category;
  reminder: ReminderOption;
  completed: boolean;
  completedAt: string | null;
  notificationId: string | null;
  createdAt: string;
  updatedAt: string;
}

export type TaskInput = Omit<
  Task,
  'id' | 'completed' | 'completedAt' | 'notificationId' | 'createdAt' | 'updatedAt'
>;

export interface AppSettings {
  notificationsEnabled: boolean;
  defaultTenMinReminder: boolean;
  themeMode: ThemeMode;
}

export const CATEGORIES: Category[] = ['Work', 'Personal', 'Health', 'Study', 'Errands'];

export const PRIORITIES: Priority[] = ['high', 'medium', 'low'];

export const REMINDER_OPTIONS: { value: ReminderOption; label: string }[] = [
  { value: 'none', label: 'No reminder' },
  { value: 'at_time', label: 'At task time' },
  { value: '10_min_before', label: '10 min before' },
  { value: '30_min_before', label: '30 min before' },
];

