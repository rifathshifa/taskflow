import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ChipOption, ChipSelector } from '@/components/ChipSelector';
import { DateTimeField } from '@/components/DateTimeField';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useTasks } from '@/context/TaskContext';
import {
  CATEGORIES,
  Category,
  PRIORITIES,
  Priority,
  REMINDER_OPTIONS,
  ReminderOption,
} from '@/types/task';
import { getTodayString, toLocalTimeString } from '@/utils/date';
import { showAlert } from '@/utils/dialogs';

const PRIORITY_OPTIONS: ChipOption<Priority>[] = PRIORITIES.map((p) => ({
  value: p,
  label: p.charAt(0).toUpperCase() + p.slice(1),
}));

const CATEGORY_OPTIONS: ChipOption<Category>[] = CATEGORIES.map((c) => ({
  value: c,
  label: c,
}));

function getDefaultTime(): string {
  const d = new Date();
  d.setMinutes(d.getMinutes() + 30);
  return toLocalTimeString(d);
}

export default function AddTaskScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ date?: string }>();
  const { addTask, settings, theme } = useTasks();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(params.date || getTodayString());
  const [time, setTime] = useState(getDefaultTime);
  const [priority, setPriority] = useState<Priority>('medium');
  const [category, setCategory] = useState<Category>('Work');
  const [reminder, setReminder] = useState<ReminderOption>(
    settings.defaultTenMinReminder ? '10_min_before' : 'at_time'
  );
  const [saving, setSaving] = useState(false);
  const [lastParamDate, setLastParamDate] = useState<string | undefined>(params.date);

  if (params.date && params.date !== lastParamDate) {
    setLastParamDate(params.date);
    setDate(params.date);
  }

  const handleSave = async () => {
    const trimmed = title.trim();
    if (!trimmed) {
      showAlert('Title required', 'Please enter a task title before saving.');
      return;
    }

    setSaving(true);
    try {
      await addTask({
        title: trimmed,
        description: description.trim(),
        date,
        time,
        priority,
        category,
        reminder,
      });

      setTitle('');
      setDescription('');
      setDate(getTodayString());
      setTime(getDefaultTime());
      setPriority('medium');
      setCategory('Work');
      setReminder(settings.defaultTenMinReminder ? '10_min_before' : 'at_time');

      router.navigate('/(tabs)');
    } catch {
      showAlert('Error', 'Could not save the task. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safe, { backgroundColor: theme.background }]}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled">
          <Text style={[styles.title, { color: theme.accentPink }]}>New Task</Text>

          {/* Title & Description */}
          <View style={styles.section}>
            <Text style={[styles.label, { color: theme.accentPink }]}>Title</Text>
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="e.g., Prepare sprint presentation"
              placeholderTextColor={theme.textMuted}
              style={[
                styles.input,
                {
                  backgroundColor: theme.surface,
                  borderColor: theme.border,
                  color: theme.text,
                },
              ]}
            />
          </View>

          <View style={styles.section}>
            <Text style={[styles.label, { color: theme.accentPink }]}>
              Description (optional)
            </Text>
            <TextInput
              value={description}
              onChangeText={setDescription}
              placeholder="Add notes..."
              placeholderTextColor={theme.textMuted}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
              style={[
                styles.input,
                styles.textArea,
                {
                  backgroundColor: theme.surface,
                  borderColor: theme.border,
                  color: theme.text,
                },
              ]}
            />
          </View>

          <View style={[styles.divider, { backgroundColor: theme.border }]} />

          {/* Date & Time */}
          <View style={styles.section}>
            <Text style={[styles.label, { color: theme.accentPink }]}>Schedule</Text>
            <DateTimeField
              date={date}
              time={time}
              onChangeDate={setDate}
              onChangeTime={setTime}
            />
          </View>

          <View style={[styles.divider, { backgroundColor: theme.border }]} />

          {/* Priority */}
          <View style={styles.section}>
            <Text style={[styles.label, { color: theme.accentPink }]}>Priority</Text>
            <ChipSelector
              options={PRIORITY_OPTIONS}
              selected={priority}
              onSelect={setPriority}
            />
          </View>

          {/* Category */}
          <View style={styles.section}>
            <Text style={[styles.label, { color: theme.accentPink }]}>Category</Text>
            <ChipSelector
              options={CATEGORY_OPTIONS}
              selected={category}
              onSelect={setCategory}
            />
          </View>

          <View style={[styles.divider, { backgroundColor: theme.border }]} />

          {/* Reminder */}
          <View style={styles.section}>
            <View style={styles.labelRow}>
              <Ionicons
                name="notifications-outline"
                size={16}
                color={theme.deepSage}
              />
              <Text style={[styles.label, { color: theme.accentPink }]}>Reminder</Text>
            </View>
            <ChipSelector
              options={REMINDER_OPTIONS}
              selected={reminder}
              onSelect={setReminder}
            />
            {!settings.notificationsEnabled && reminder !== 'none' && (
              <Text style={[styles.hint, { color: theme.danger }]}>
                Notifications are disabled in Settings.
              </Text>
            )}
          </View>
        </ScrollView>

        {/* Pinned Bottom Save Button */}
        <View
          style={[
            styles.footer,
            { backgroundColor: theme.background, borderTopColor: theme.border },
          ]}>
          <Pressable
            onPress={handleSave}
            disabled={saving}
            style={({ pressed }) => [
              styles.saveBtn,
              {
                backgroundColor: theme.deepSage,
                opacity: saving || pressed ? 0.85 : 1,
              },
            ]}>
            <Text style={styles.saveBtnText}>
              {saving ? 'Saving...' : 'Save Task'}
            </Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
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
    paddingBottom: Spacing.lg,
    gap: Spacing.md,
  },
  title: {
    fontSize: 26,
    fontFamily: Fonts.displayBold,
    letterSpacing: -0.3,
    marginBottom: 4,
  },
  section: {
    gap: Spacing.sm,
  },
  divider: {
    height: 1,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  label: {
    fontSize: 14,
    fontFamily: Fonts.sansSemiBold,
  },
  input: {
    borderWidth: 1,
    borderRadius: Radius.md,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
    fontFamily: Fonts.sansRegular,
  },
  textArea: {
    minHeight: 80,
  },
  hint: {
    fontSize: 12,
    fontFamily: Fonts.sansMedium,
  },
  footer: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 12,
    borderTopWidth: 1,
  },
  saveBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: Radius.pill,
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontFamily: Fonts.sansBold,
  },
});
