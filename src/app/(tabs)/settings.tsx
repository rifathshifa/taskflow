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
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useTasks } from '@/context/TaskContext';
import { sendTestNotification } from '@/services/notifications';
import { ThemeMode } from '@/types/task';
import { showAlert } from '@/utils/dialogs';

const THEME_OPTIONS: { value: ThemeMode; label: string }[] = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'system', label: 'System' },
];

export default function SettingsScreen() {
  const { settings, theme, updateSettings } = useTasks();
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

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
        'Please allow notifications for TaskFlow in your device settings.';
      setStatusMessage(msg);
      showAlert('Notification notice', msg);
    }
  };

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safe, { backgroundColor: theme.background }]}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        <Text style={[styles.title, { color: theme.accentPink }]}>Settings</Text>

        {!!statusMessage && (
          <View
            style={[
              styles.statusBanner,
              { backgroundColor: theme.softSage, borderColor: theme.border },
            ]}>
            <Ionicons name="information-circle-outline" size={17} color={theme.deepSage} />
            <Text style={[styles.statusBannerText, { color: theme.text }]}>
              {statusMessage}
            </Text>
          </View>
        )}

        {/* Notifications */}
        <AnimatedCard style={styles.card}>
          <Text style={[styles.sectionTitle, { color: theme.accentPink }]}>
            Notifications
          </Text>

          <View style={styles.settingRow}>
            <View style={styles.settingText}>
              <Text style={[styles.settingTitle, { color: theme.text }]}>
                Task Reminders
              </Text>
              <Text style={[styles.settingDesc, { color: theme.textMuted }]}>
                Alert me for upcoming scheduled tasks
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
                Pre-select 10-minute reminder on new tasks
              </Text>
            </View>
            <Switch
              value={settings.defaultTenMinReminder}
              onValueChange={(val) => updateSettings({ defaultTenMinReminder: val })}
              trackColor={{ false: theme.border, true: theme.mutedGreen }}
              thumbColor={settings.defaultTenMinReminder ? theme.deepSage : '#f4f3f4'}
            />
          </View>

          <Pressable onPress={handleTestNotification} hitSlop={8}>
            <Text style={[styles.subtleLink, { color: theme.deepSage }]}>
              Send test notification
            </Text>
          </Pressable>
        </AnimatedCard>

        {/* Appearance: Single-row segmented control */}
        <AnimatedCard delay={50} style={styles.card}>
          <Text style={[styles.sectionTitle, { color: theme.accentPink }]}>
            Appearance
          </Text>

          <View
            style={[
              styles.segmentedControl,
              { backgroundColor: theme.surfaceElevated, borderColor: theme.border },
            ]}>
            {THEME_OPTIONS.map((opt) => {
              const isSelected = settings.themeMode === opt.value;
              return (
                <Pressable
                  key={opt.value}
                  onPress={() => updateSettings({ themeMode: opt.value })}
                  style={[
                    styles.segment,
                    isSelected && {
                      backgroundColor: theme.accentPink,
                    },
                  ]}>
                  <Text
                    style={[
                      styles.segmentText,
                      { color: isSelected ? '#FFFFFF' : theme.textMuted },
                    ]}>
                    {opt.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </AnimatedCard>

        <Text style={[styles.footerNote, { color: theme.textMuted }]}>
          TaskFlow v1.0.0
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
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.xl,
    gap: Spacing.md,
  },
  title: {
    fontSize: 26,
    fontFamily: Fonts.displayBold,
    letterSpacing: -0.3,
  },
  card: {
    gap: 12,
  },
  sectionTitle: {
    fontSize: 17,
    fontFamily: Fonts.displaySemiBold,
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
    fontSize: 14,
    fontFamily: Fonts.sansSemiBold,
  },
  settingDesc: {
    fontSize: 13,
    fontFamily: Fonts.sansRegular,
    lineHeight: 18,
  },
  divider: {
    height: 1,
  },
  subtleLink: {
    fontSize: 13,
    fontFamily: Fonts.sansSemiBold,
    marginTop: 2,
  },
  segmentedControl: {
    flexDirection: 'row',
    borderRadius: Radius.md,
    borderWidth: 1,
    padding: 3,
    gap: 4,
  },
  segment: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: Radius.sm,
  },
  segmentText: {
    fontSize: 13.5,
    fontFamily: Fonts.sansSemiBold,
  },
  footerNote: {
    textAlign: 'center',
    fontSize: 12,
    fontFamily: Fonts.sansRegular,
    marginTop: 4,
  },
  statusBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  statusBannerText: {
    flex: 1,
    fontSize: 13,
    fontFamily: Fonts.sansMedium,
  },
});
