import AsyncStorage from '@react-native-async-storage/async-storage';

import { AppSettings, Task } from '@/types/task';
import { addDaysToDateString, getTodayString } from '@/utils/date';

const TASKS_KEY = '@taskflow/tasks_v1';
const SETTINGS_KEY = '@taskflow/settings_v1';
const INITIALIZED_KEY = '@taskflow/initialized_v1';

export const DEFAULT_SETTINGS: AppSettings = {
  notificationsEnabled: true,
  defaultTenMinReminder: true,
  themeMode: 'light',
};

function buildInitialSampleTasks(): Task[] {
  const today = getTodayString();
  const tomorrow = addDaysToDateString(today, 1);
  const inTwoDays = addDaysToDateString(today, 2);
  const nowIso = new Date().toISOString();

  return [
    {
      id: 'seed-1',
      title: 'Morning focus & daily planning',
      description: 'Review priorities for the day and block deep-work hours.',
      date: today,
      time: '09:00',
      priority: 'high',
      category: 'Work',
      reminder: '10_min_before',
      completed: true,
      completedAt: nowIso,
      notificationId: null,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'seed-2',
      title: 'Design system review',
      description: 'Audit spacing, typography, and Sage & Cream color contrast.',
      date: today,
      time: '14:30',
      priority: 'high',
      category: 'Work',
      reminder: '10_min_before',
      completed: false,
      completedAt: null,
      notificationId: null,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'seed-3',
      title: '30-minute outdoor walk',
      description: 'Step away from screens for fresh air and light movement.',
      date: today,
      time: '17:30',
      priority: 'medium',
      category: 'Health',
      reminder: '10_min_before',
      completed: false,
      completedAt: null,
      notificationId: null,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'seed-4',
      title: 'Pick up groceries',
      description: 'Matcha, oat milk, fresh greens, and sourdough.',
      date: tomorrow,
      time: '18:00',
      priority: 'low',
      category: 'Errands',
      reminder: '30_min_before',
      completed: false,
      completedAt: null,
      notificationId: null,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'seed-5',
      title: 'Read TypeScript handbook chapter',
      description: 'Study utility types and generic constraints.',
      date: inTwoDays,
      time: '20:00',
      priority: 'medium',
      category: 'Study',
      reminder: '10_min_before',
      completed: false,
      completedAt: null,
      notificationId: null,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
  ];
}

export async function loadTasks(): Promise<Task[]> {
  try {
    const initialized = await AsyncStorage.getItem(INITIALIZED_KEY);
    const raw = await AsyncStorage.getItem(TASKS_KEY);

    if (!initialized) {
      const sample = buildInitialSampleTasks();
      await AsyncStorage.setItem(TASKS_KEY, JSON.stringify(sample));
      await AsyncStorage.setItem(INITIALIZED_KEY, 'true');
      return sample;
    }

    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.warn('Failed to load tasks from AsyncStorage:', error);
    return [];
  }
}

export async function saveTasks(tasks: Task[]): Promise<void> {
  try {
    await AsyncStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
  } catch (error) {
    console.warn('Failed to save tasks to AsyncStorage:', error);
  }
}

export async function loadSettings(): Promise<AppSettings> {
  try {
    const raw = await AsyncStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch (error) {
    console.warn('Failed to load settings from AsyncStorage:', error);
    return DEFAULT_SETTINGS;
  }
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  try {
    await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch (error) {
    console.warn('Failed to save settings to AsyncStorage:', error);
  }
}

