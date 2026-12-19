import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { Task } from '@/types/task';
import { computeReminderDate, formatDisplayTime } from '@/utils/date';

const ANDROID_CHANNEL_ID = 'taskflow-reminders';

let handlerConfigured = false;

export function configureNotificationHandler(): void {
  if (handlerConfigured || Platform.OS === 'web') return;
  handlerConfigured = true;

  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
}

export async function ensureNotificationPermissions(): Promise<boolean> {
  if (Platform.OS === 'web') return false;

  try {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync(ANDROID_CHANNEL_ID, {
        name: 'Task Reminders',
        importance: 4, // AndroidImportance.HIGH
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#0F8B5F',
        sound: 'default',
      });
    }

    const existing = await Notifications.getPermissionsAsync();
    if (existing.status === 'granted') return true;

    const requested = await Notifications.requestPermissionsAsync();
    return requested.status === 'granted';
  } catch (error) {
    console.warn('Notification permission check failed:', error);
    return false;
  }
}

export async function cancelTaskNotification(notificationId: string | null): Promise<void> {
  if (!notificationId || Platform.OS === 'web') return;
  try {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
  } catch (error) {
    console.warn('Failed to cancel scheduled notification:', error);
  }
}

export async function cancelAllTaskNotifications(): Promise<void> {
  if (Platform.OS === 'web') return;
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch (error) {
    console.warn('Failed to cancel all notifications:', error);
  }
}

export async function scheduleTaskNotification(
  task: Task,
  notificationsEnabled: boolean
): Promise<string | null> {
  if (Platform.OS === 'web') return null;

  // Always cancel any previous notification for this task first
  if (task.notificationId) {
    await cancelTaskNotification(task.notificationId);
  }

  if (!notificationsEnabled || task.completed || task.reminder === 'none') {
    return null;
  }

  const triggerDate = computeReminderDate(task.date, task.time, task.reminder);
  if (!triggerDate || triggerDate.getTime() <= Date.now()) {
    return null;
  }

  const hasPermission = await ensureNotificationPermissions();
  if (!hasPermission) return null;

  const reminderPrefix =
    task.reminder === '10_min_before'
      ? 'Starts in 10 min'
      : task.reminder === '30_min_before'
        ? 'Starts in 30 min'
        : 'Starting now';

  try {
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: `TaskFlow · ${reminderPrefix}`,
        body: `${task.title} (${formatDisplayTime(task.time)})`,
        data: { taskId: task.id },
        sound: 'default',
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: triggerDate,
        channelId: Platform.OS === 'android' ? ANDROID_CHANNEL_ID : undefined,
      },
    });
    return id;
  } catch (error) {
    console.warn('Failed to schedule notification:', error);
    return null;
  }
}

export async function sendTestNotification(): Promise<{
  ok: boolean;
  reason?: string;
}> {
  if (Platform.OS === 'web') {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return {
        ok: false,
        reason: 'This browser does not support Web Notifications. Test on Android Expo Go for native alerts.',
      };
    }

    try {
      const permission =
        window.Notification.permission === 'granted'
          ? 'granted'
          : await window.Notification.requestPermission();

      if (permission !== 'granted') {
        return {
          ok: false,
          reason: 'Browser notification permission was denied. Allow notifications in your browser site settings.',
        };
      }

      setTimeout(() => {
        new window.Notification('TaskFlow Reminders Active', {
          body: 'You will receive timely reminders 10 minutes before your scheduled tasks.',
        });
      }, 1500);

      return { ok: true };
    } catch {
      return {
        ok: false,
        reason: 'Could not trigger browser notification. Test on Android Expo Go for native alerts.',
      };
    }
  }

  const hasPermission = await ensureNotificationPermissions();
  if (!hasPermission) {
    return {
      ok: false,
      reason: 'Please allow notifications for Expo Go / TaskFlow in your device settings.',
    };
  }

  try {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'TaskFlow Reminders Active',
        body: 'You will receive timely reminders 10 minutes before your scheduled tasks.',
        sound: 'default',
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: 2,
        channelId: Platform.OS === 'android' ? ANDROID_CHANNEL_ID : undefined,
      },
    });
    return { ok: true };
  } catch (error) {
    console.warn('Failed to send test notification:', error);
    return { ok: false, reason: 'Failed to schedule test notification.' };
  }
}
