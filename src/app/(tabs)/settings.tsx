import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AnimatedCard } from '@/components/AnimatedCard';
import { ChipOption, ChipSelector } from '@/components/ChipSelector';
import { Radius, Spacing } from '@/constants/theme';
import { useTasks } from '@/context/TaskContext';
import { sendTestNotification } from '@/services/notifications';
import { ThemeMode } from '@/types/task';
import { confirmAction, showAlert } from '@/utils/dialogs';

const THEME_OPTIONS: ChipOption<ThemeMode>[] = [
  { value: 'dark', label: 'Midnight (Dark)' },
  { value: 'light', label: 'Soft White (Light)' },
  { value: 'system', label: 'System' },
];

export default function SettingsScreen() {
  const { tasks, settings, theme, updateSettings, clearCompletedTasks } = useTasks();
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const completedCount = tasks.filter((t) => t.completed).length;

  const handleTestNotification = async () => {
    if (!settings.notificationsEnabled) {
      const msg = 'Turn on Task Reminders first to test notifications.';
      setStatusMessage(msg);
      showAlert('Notifications disabled', msg);
      return;
    }
    const res = await sendTestNotification();
    if (res.ok) {
      const msg = 'Test notification scheduled — it will appear in ~2 seconds.';
      setStatusMessage(msg);
      showAlert('Scheduled', msg);
    } else {
      const msg =
        res.reason ??
        'Please allow notifications for Expo Go / TaskFlow in your device settings.';
      setStatusMessage(msg);
      showAlert('Notification notice', msg);
    }
  };

  const handleClearCompleted = () => {
    if (completedCount === 0) {
      const msg = 'You have no completed tasks to clear.';
      setStatusMessage(msg);
      showAlert('Nothing to clear', msg);
      return;
    }
    confirmAction(
      'Clear completed tasks?',
      `This will permanently remove ${completedCount} completed ${completedCount === 1 ? 'task' : 'tasks'}.`,
      'Clear',
      async () => {
        await clearCompletedTasks();
        setStatusMessage(`Cleared ${completedCount} completed ${completedCount === 1 ? 'task' : 'tasks'}.`);
      }
    );
  };

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safe, { backgroundColor: theme.background }]}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.text }]}>Settings</Text>
          <Text style={[styles.subtitle, { color: theme.textMuted }]}>
            Customize reminders and appearance
          </Text>
        </View>

        {!!statusMessage && (
          <View
            style={[
              styles.statusBanner,
              { backgroundColor: theme.softSage, borderColor: theme.deepSage },
            ]}>
            <Ionicons name="information-circle-outline" size={18} color={theme.deepSage} />
            <Text style={[styles.statusBannerText, { color: theme.text }]}>
              {statusMessage}
            </Text>
          </View>
        )}

        {/* Notifications */}
        <AnimatedCard style={styles.card}>
          <View style={styles.sectionLabelRow}>
            <Ionicons name="notifications-outline" size={18} color={theme.deepSage} />
            <Text style={[styles.sectionTitle, { color: theme.text }]}>
              Notifications
            </Text>
          </View>

          <View style={styles.settingRow}>
            <View style={styles.settingText}>
              <Text style={[styles.settingTitle, { color: theme.text }]}>
                Task Reminders
              </Text>
              <Text style={[styles.settingDesc, { color: theme.textMuted }]}>
                Schedule local alerts for upcoming tasks
              </Text>
            </View>
            <Switch
              value={settings.notificationsEnabled}
              onValueChange={(val) => updateSettings({ notificationsEnabled: val })}
              trackColor={{ false: theme.border, true: theme.mutedGreen }}
              thumbColor={settings.notificationsEnabled ? theme.deepSage : '#f4f3f4'}
            />
          </View>

          <View style={[styles.divider, { backgroundColor: theme.border }]} />

          <View style={styles.settingRow}>
            <View style={styles.settingText}>
              <Text style={[styles.settingTitle, { color: theme.text }]}>
                Default 10-Min Before
              </Text>
              <Text style={[styles.settingDesc, { color: theme.textMuted }]}>
                Pre-select 10-minute-before reminder on new tasks
              </Text>
            </View>
            <Switch
              value={settings.defaultTenMinReminder}
              onValueChange={(val) => updateSettings({ defaultTenMinReminder: val })}
              trackColor={{ false: theme.border, true: theme.mutedGreen }}
              thumbColor={settings.defaultTenMinReminder ? theme.deepSage : '#f4f3f4'}
            />
          </View>

          <Pressable
            onPress={handleTestNotification}
            style={[
              styles.actionBtn,
              { backgroundColor: theme.softSage },
            ]}>
            <Ionicons name="paper-plane-outline" size={17} color={theme.deepSage} />
            <Text style={[styles.actionBtnText, { color: theme.deepSage }]}>
              Send Test Notification
            </Text>
          </Pressable>
        </AnimatedCard>

        {/* Appearance */}
        <AnimatedCard delay={60} style={styles.card}>
          <View style={styles.sectionLabelRow}>
            <Ionicons name="color-palette-outline" size={18} color={theme.deepSage} />
            <Text style={[styles.sectionTitle, { color: theme.text }]}>
              Appearance
            </Text>
          </View>

          <Text style={[styles.settingDesc, { color: theme.textMuted }]}>
            Choose your preferred Midnight &amp; Mint theme mode
          </Text>

          <ChipSelector
            options={THEME_OPTIONS}
            selected={settings.themeMode}
            onSelect={(mode) => updateSettings({ themeMode: mode })}
          />
        </AnimatedCard>

        {/* Data Management */}
        <AnimatedCard delay={120} style={styles.card}>
          <View style={styles.sectionLabelRow}>
            <Ionicons name="folder-outline" size={18} color={theme.deepSage} />
            <Text style={[styles.sectionTitle, { color: theme.text }]}>
              Data &amp; Storage
            </Text>
          </View>

          <Text style={[styles.settingDesc, { color: theme.textMuted }]}>
            All tasks are stored locally on your device using AsyncStorage ({tasks.length} total tasks).
          </Text>

          <Pressable
            onPress={handleClearCompleted}
            style={[
              styles.actionBtn,
              {
                backgroundColor: theme.isDark ? '#3A231F' : '#FBEAE5',
              },
            ]}>
            <Ionicons name="trash-outline" size={17} color={theme.danger} />
            <Text style={[styles.actionBtnText, { color: theme.danger }]}>
              Clear Completed Tasks ({completedCount})
            </Text>
          </Pressable>
        </AnimatedCard>

        <Text style={[styles.footerNote, { color: theme.textMuted }]}>
          TaskFlow · Smart Task Scheduler v1.0.0
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: 36,
    gap: Spacing.md,
  },
  header: {
    gap: 2,
    marginBottom: 4,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 13.5,
    fontWeight: '500',
  },
  card: {
    gap: Spacing.md,
  },
  sectionLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionTitle: {
    fontSize: 16.5,
    fontWeight: '700',
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
  },
  settingText: {
    flex: 1,
    gap: 2,
  },
  settingTitle: {
    fontSize: 15,
    fontWeight: '600',
  },
  settingDesc: {
    fontSize: 13,
    lineHeight: 18,
  },
  divider: {
    height: 1,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: Radius.md,
  },
  actionBtnText: {
    fontSize: 14,
    fontWeight: '700',
  },
  footerNote: {
    textAlign: 'center',
    fontSize: 12,
    marginTop: 8,
  },
  statusBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: Spacing.md,
    paddingVertical: 10,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  statusBannerText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
  },
});

