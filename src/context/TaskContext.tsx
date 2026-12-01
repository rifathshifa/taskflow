import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';

import { DarkThemeColors, LightThemeColors, ThemeColors } from '@/constants/theme';
import {
  cancelAllTaskNotifications,
  cancelTaskNotification,
  configureNotificationHandler,
  ensureNotificationPermissions,
  scheduleTaskNotification,
} from '@/services/notifications';
import {
  DEFAULT_SETTINGS,
  loadSettings,
  loadTasks,
  saveSettings,
  saveTasks,
} from '@/services/storage';
import { AppSettings, Task, TaskInput } from '@/types/task';

interface TaskContextValue {
  tasks: Task[];
  loading: boolean;
  settings: AppSettings;
  theme: ThemeColors;
  addTask: (input: TaskInput) => Promise<Task>;
  updateTask: (id: string, patch: Partial<TaskInput> & { completed?: boolean }) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  toggleComplete: (id: string) => Promise<void>;
  rescheduleTask: (id: string, date: string, time: string) => Promise<void>;
  clearCompletedTasks: () => Promise<void>;
  updateSettings: (patch: Partial<AppSettings>) => Promise<void>;
  getTaskById: (id: string) => Task | undefined;
}

const TaskContext = createContext<TaskContextValue | null>(null);

function generateId(): string {
  return `task-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function TaskProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useColorScheme();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    configureNotificationHandler();

    let mounted = true;
    (async () => {
      const [storedTasks, storedSettings] = await Promise.all([loadTasks(), loadSettings()]);
      if (!mounted) return;
      setTasks(storedTasks);
      setSettings(storedSettings);
      setLoading(false);

      if (storedSettings.notificationsEnabled) {
        await ensureNotificationPermissions();
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  const theme = useMemo<ThemeColors>(() => {
    const useDark =
      settings.themeMode === 'dark' ||
      (settings.themeMode === 'system' && systemScheme === 'dark');
    return useDark ? DarkThemeColors : LightThemeColors;
  }, [settings.themeMode, systemScheme]);

  const persistTasks = useCallback((nextTasks: Task[]) => {
    setTasks(nextTasks);
    saveTasks(nextTasks);
  }, []);

  const addTask = useCallback(
    async (input: TaskInput): Promise<Task> => {
      const nowIso = new Date().toISOString();
      const draft: Task = {
        ...input,
        id: generateId(),
        completed: false,
        completedAt: null,
        notificationId: null,
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      const notificationId = await scheduleTaskNotification(draft, settings.notificationsEnabled);
      const created: Task = { ...draft, notificationId };

      setTasks((prev) => {
        const next = [created, ...prev];
        saveTasks(next);
        return next;
      });
      return created;
    },
    [settings.notificationsEnabled]
  );

  const updateTask = useCallback(
    async (id: string, patch: Partial<TaskInput> & { completed?: boolean }) => {
      const target = tasks.find((t) => t.id === id);
      if (!target) return;

      const nowIso = new Date().toISOString();
      const nextCompleted = patch.completed ?? target.completed;
      const updatedBase: Task = {
        ...target,
        ...patch,
        completed: nextCompleted,
        completedAt:
          patch.completed !== undefined
            ? patch.completed
              ? nowIso
              : null
            : target.completedAt,
        updatedAt: nowIso,
      };

      const notificationId = await scheduleTaskNotification(
        updatedBase,
        settings.notificationsEnabled
      );
      const finalTask: Task = { ...updatedBase, notificationId };

      setTasks((prev) => {
        const next = prev.map((t) => (t.id === id ? finalTask : t));
        saveTasks(next);
        return next;
      });
    },
    [tasks, settings.notificationsEnabled]
  );

  const deleteTask = useCallback(
    async (id: string) => {
      const target = tasks.find((t) => t.id === id);
      if (target?.notificationId) {
        await cancelTaskNotification(target.notificationId);
      }
      setTasks((prev) => {
        const next = prev.filter((t) => t.id !== id);
        saveTasks(next);
        return next;
      });
    },
    [tasks]
  );

  const toggleComplete = useCallback(
    async (id: string) => {
      const target = tasks.find((t) => t.id === id);
      if (!target) return;

      const nextCompleted = !target.completed;
      const nowIso = new Date().toISOString();

      let nextNotificationId: string | null = target.notificationId;
      if (nextCompleted) {
        await cancelTaskNotification(target.notificationId);
        nextNotificationId = null;
      } else {
        nextNotificationId = await scheduleTaskNotification(
          { ...target, completed: false },
          settings.notificationsEnabled
        );
      }

      const updated: Task = {
        ...target,
        completed: nextCompleted,
        completedAt: nextCompleted ? nowIso : null,
        notificationId: nextNotificationId,
        updatedAt: nowIso,
      };

      setTasks((prev) => {
        const next = prev.map((t) => (t.id === id ? updated : t));
        saveTasks(next);
        return next;
      });
    },
    [tasks, settings.notificationsEnabled]
  );

  const rescheduleTask = useCallback(
    async (id: string, date: string, time: string) => {
      await updateTask(id, { date, time, completed: false });
    },
    [updateTask]
  );

  const clearCompletedTasks = useCallback(async () => {
    const completed = tasks.filter((t) => t.completed);
    await Promise.all(completed.map((t) => cancelTaskNotification(t.notificationId)));
    const remaining = tasks.filter((t) => !t.completed);
    persistTasks(remaining);
  }, [tasks, persistTasks]);

  const updateSettings = useCallback(
    async (patch: Partial<AppSettings>) => {
      const nextSettings: AppSettings = { ...settings, ...patch };
      setSettings(nextSettings);
      await saveSettings(nextSettings);

      if (patch.notificationsEnabled !== undefined && patch.notificationsEnabled !== settings.notificationsEnabled) {
        if (!patch.notificationsEnabled) {
          await cancelAllTaskNotifications();
          setTasks((prev) => {
            const cleared = prev.map((t) => ({ ...t, notificationId: null }));
            saveTasks(cleared);
            return cleared;
          });
        } else {
          await ensureNotificationPermissions();
          const updatedList = await Promise.all(
            tasks.map(async (t) => {
              const nid = await scheduleTaskNotification(t, true);
              return { ...t, notificationId: nid };
            })
          );
          persistTasks(updatedList);
        }
      }
    },
    [settings, tasks, persistTasks]
  );

  const getTaskById = useCallback(
    (id: string) => tasks.find((t) => t.id === id),
    [tasks]
  );

  const value = useMemo<TaskContextValue>(
    () => ({
      tasks,
      loading,
      settings,
      theme,
      addTask,
      updateTask,
      deleteTask,
      toggleComplete,
      rescheduleTask,
      clearCompletedTasks,
      updateSettings,
      getTaskById,
    }),
    [
      tasks,
      loading,
      settings,
      theme,
      addTask,
      updateTask,
      deleteTask,
      toggleComplete,
      rescheduleTask,
      clearCompletedTasks,
      updateSettings,
      getTaskById,
    ]
  );

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
}

export function useTasks(): TaskContextValue {
  const ctx = useContext(TaskContext);
  if (!ctx) {
    throw new Error('useTasks must be used within a TaskProvider');
  }
  return ctx;
}

