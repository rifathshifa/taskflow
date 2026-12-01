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

import { AnimatedCard } from '@/components/AnimatedCard';
import { ChipOption, ChipSelector } from '@/components/ChipSelector';
import { DateTimeField } from '@/components/DateTimeField';
import { Radius, Spacing } from '@/constants/theme';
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
          <View style={styles.header}>
            <Text style={[styles.title, { color: theme.text }]}>New Task</Text>
            <Text style={[styles.subtitle, { color: theme.textMuted }]}>
              Schedule your next focus block or reminder
            </Text>
          </View>

          <AnimatedCard style={styles.formCard}>
            <View style={styles.fieldGroup}>
              <Text style={[styles.label, { color: theme.text }]}>Title</Text>
              <TextInput
                value={title}
                onChangeText={setTitle}
                placeholder="e.g., Prepare sprint presentation"
                placeholderTextColor={theme.textMuted}
                style={[
                  styles.input,
                  {
                    backgroundColor: theme.background,
                    borderColor: theme.border,
                    color: theme.text,
                  },
                ]}
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={[styles.label, { color: theme.text }]}>
                Description (optional)
              </Text>
              <TextInput
                value={description}
                onChangeText={setDescription}
                placeholder="Add notes, links, or checklist items..."
                placeholderTextColor={theme.textMuted}
                multiline
                numberOfLines={3}
                textAlignVertical="top"
                style={[
                  styles.input,
                  styles.textArea,
                  {
                    backgroundColor: theme.background,
                    borderColor: theme.border,
                    color: theme.text,
                  },
                ]}
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={[styles.label, { color: theme.text }]}>Schedule</Text>
              <DateTimeField
                date={date}
                time={time}
                onChangeDate={setDate}
                onChangeTime={setTime}
              />
            </View>
          </AnimatedCard>

          <AnimatedCard delay={60} style={styles.formCard}>
            <View style={styles.fieldGroup}>
              <Text style={[styles.label, { color: theme.text }]}>Priority</Text>
              <ChipSelector
                options={PRIORITY_OPTIONS}
                selected={priority}
                onSelect={setPriority}
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={[styles.label, { color: theme.text }]}>Category</Text>
              <ChipSelector
                options={CATEGORY_OPTIONS}
                selected={category}
                onSelect={setCategory}
              />
            </View>

            <View style={styles.fieldGroup}>
              <View style={styles.labelRow}>
                <Ionicons
                  name="notifications-outline"
                  size={16}
                  color={theme.deepSage}
                />
                <Text style={[styles.label, { color: theme.text }]}>Reminder</Text>
              </View>
              <ChipSelector
                options={REMINDER_OPTIONS}
                selected={reminder}
                onSelect={setReminder}
              />
              {!settings.notificationsEnabled && reminder !== 'none' && (
                <Text style={[styles.hint, { color: theme.danger }]}>
                  Notifications are disabled in Settings. Enable them to receive alerts.
                </Text>
              )}
            </View>
          </AnimatedCard>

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
            <Ionicons name="checkmark-circle-outline" size={20} color="#F0F5EF" />
            <Text style={styles.saveBtnText}>
              {saving ? 'Scheduling...' : 'Create Task'}
            </Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: 40,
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
  formCard: {
    gap: Spacing.md,
  },
  fieldGroup: {
    gap: Spacing.sm,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  label: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  input: {
    borderWidth: 1,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: 12,
    fontSize: 15,
  },
  textArea: {
    minHeight: 84,
  },
  hint: {
    fontSize: 12,
    fontWeight: '500',
  },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    paddingVertical: 16,
    borderRadius: Radius.pill,
    marginTop: Spacing.xs,
  },
  saveBtnText: {
    color: '#F0F5EF',
    fontSize: 16,
    fontWeight: '700',
  },
});
