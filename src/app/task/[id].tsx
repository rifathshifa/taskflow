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
import {
  addDaysToDateString,
  formatDisplayTime,
  formatFullDate,
  getTodayString,
  parseLocalDateTime,
  toLocalDateString,
  toLocalTimeString,
} from '@/utils/date';
import { confirmAction, showAlert } from '@/utils/dialogs';

const PRIORITY_OPTIONS: ChipOption<Priority>[] = PRIORITIES.map((p) => ({
  value: p,
  label: p.charAt(0).toUpperCase() + p.slice(1),
}));

const CATEGORY_OPTIONS: ChipOption<Category>[] = CATEGORIES.map((c) => ({
  value: c,
  label: c,
}));

export default function TaskDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getTaskById, updateTask, deleteTask, toggleComplete, rescheduleTask, theme } =
    useTasks();

  const task = id ? getTaskById(id) : undefined;

  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(task?.title ?? '');
  const [description, setDescription] = useState(task?.description ?? '');
  const [date, setDate] = useState(task?.date ?? getTodayString());
  const [time, setTime] = useState(task?.time ?? '09:00');
  const [priority, setPriority] = useState<Priority>(task?.priority ?? 'medium');
  const [category, setCategory] = useState<Category>(task?.category ?? 'Work');
  const [reminder, setReminder] = useState<ReminderOption>(
    task?.reminder ?? '10_min_before'
  );

  const handleToggleEdit = () => {
    if (!isEditing && task) {
      setTitle(task.title);
      setDescription(task.description);
      setDate(task.date);
      setTime(task.time);
      setPriority(task.priority);
      setCategory(task.category);
      setReminder(task.reminder);
    }
    setIsEditing((e) => !e);
  };

  if (!task) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
        <View style={styles.topBar}>
          <Pressable onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={22} color={theme.text} />
          </Pressable>
          <Text style={[styles.topBarTitle, { color: theme.text }]}>Task Details</Text>
          <View style={{ width: 38 }} />
        </View>
        <View style={styles.missingWrap}>
          <Text style={[styles.missingText, { color: theme.textMuted }]}>
            Task not found.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const priorityStyle = theme.priority[task.priority];
  const reminderLabel =
    REMINDER_OPTIONS.find((r) => r.value === task.reminder)?.label ?? 'None';

  const handleSaveEdit = async () => {
    const trimmed = title.trim();
    if (!trimmed) {
      showAlert('Title required', 'Task title cannot be empty.');
      return;
    }
    await updateTask(task.id, {
      title: trimmed,
      description: description.trim(),
      date,
      time,
      priority,
      category,
      reminder,
    });
    setIsEditing(false);
  };

  const handleDelete = () => {
    confirmAction(
      'Delete task?',
      `Are you sure you want to delete "${task.title}"?`,
      'Delete',
      async () => {
        await deleteTask(task.id);
        router.back();
      }
    );
  };

  const handleReschedulePlusOneHour = async () => {
    const dt = parseLocalDateTime(task.date, task.time);
    dt.setHours(dt.getHours() + 1);
    await rescheduleTask(task.id, toLocalDateString(dt), toLocalTimeString(dt));
    showAlert('Rescheduled', 'Task moved forward by 1 hour.');
  };

  const handleRescheduleTomorrowMorning = async () => {
    const tomorrow = addDaysToDateString(getTodayString(), 1);
    await rescheduleTask(task.id, tomorrow, '09:00');
    showAlert('Rescheduled', 'Task moved to tomorrow at 9:00 AM.');
  };

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safe, { backgroundColor: theme.background }]}>
      <View style={styles.topBar}>
        <Pressable
          onPress={() => router.back()}
          style={[styles.backBtn, { backgroundColor: theme.surface }]}>
          <Ionicons name="arrow-back" size={20} color={theme.text} />
        </Pressable>
        <Text style={[styles.topBarTitle, { color: theme.accentPink }]}>
          {isEditing ? 'Edit Task' : 'Task Details'}
        </Text>
        <Pressable
          onPress={handleToggleEdit}
          style={[styles.editToggle, { backgroundColor: theme.softSage }]}>
          <Ionicons
            name={isEditing ? 'close' : 'create-outline'}
            size={18}
            color={theme.accentPink}
          />
          <Text style={[styles.editToggleText, { color: theme.accentPink }]}>
            {isEditing ? 'Cancel' : 'Edit'}
          </Text>
        </Pressable>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled">
          {isEditing ? (
            <>
              <AnimatedCard style={styles.card}>
                <View style={styles.fieldGroup}>
                  <Text style={[styles.label, { color: theme.text }]}>Title</Text>
                  <TextInput
                    value={title}
                    onChangeText={setTitle}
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
                    Description
                  </Text>
                  <TextInput
                    value={description}
                    onChangeText={setDescription}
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

              <AnimatedCard delay={50} style={styles.card}>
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
                  <Text style={[styles.label, { color: theme.text }]}>Reminder</Text>
                  <ChipSelector
                    options={REMINDER_OPTIONS}
                    selected={reminder}
                    onSelect={setReminder}
                  />
                </View>
              </AnimatedCard>

              <Pressable
                onPress={handleSaveEdit}
                style={[styles.primaryBtn, { backgroundColor: theme.deepSage }]}>
                <Ionicons name="save-outline" size={19} color="#FFFFFF" />
                <Text style={styles.primaryBtnText}>Save Changes</Text>
              </Pressable>
            </>
          ) : (
            <>
              <AnimatedCard style={styles.card}>
                <View style={styles.badgesRow}>
                  <View
                    style={[
                      styles.statusBadge,
                      {
                        backgroundColor: task.completed
                          ? theme.softSage
                          : theme.surfaceElevated,
                      },
                    ]}>
                    <Ionicons
                      name={task.completed ? 'checkmark-circle' : 'time-outline'}
                      size={14}
                      color={task.completed ? theme.deepSage : theme.textMuted}
                    />
                    <Text
                      style={[
                        styles.statusText,
                        { color: task.completed ? theme.deepSage : theme.textMuted },
                      ]}>
                      {task.completed ? 'Completed' : 'Pending'}
                    </Text>
                  </View>

                  <View
                    style={[styles.statusBadge, { backgroundColor: priorityStyle.bg }]}>
                    <Text
                      style={[styles.statusText, { color: priorityStyle.color }]}>
                      {task.priority.toUpperCase()} PRIORITY
                    </Text>
                  </View>
                </View>

                <Text
                  style={[
                    styles.detailTitle,
                    {
                      color: theme.text,
                      textDecorationLine: task.completed ? 'line-through' : 'none',
                    },
                  ]}>
                  {task.title}
                </Text>

                {!!task.description && (
                  <Text style={[styles.detailDesc, { color: theme.textMuted }]}>
                    {task.description}
                  </Text>
                )}

                <View style={[styles.divider, { backgroundColor: theme.border }]} />

                <View style={styles.infoList}>
                  <View style={styles.infoRow}>
                    <Ionicons
                      name="calendar-outline"
                      size={18}
                      color={theme.deepSage}
                    />
                    <Text style={[styles.infoText, { color: theme.text }]}>
                      {formatFullDate(task.date)}
                    </Text>
                  </View>
                  <View style={styles.infoRow}>
                    <Ionicons name="time-outline" size={18} color={theme.deepSage} />
                    <Text style={[styles.infoText, { color: theme.text }]}>
                      {formatDisplayTime(task.time)}
                    </Text>
                  </View>
                  <View style={styles.infoRow}>
                    <Ionicons
                      name="pricetag-outline"
                      size={18}
                      color={theme.deepSage}
                    />
                    <Text style={[styles.infoText, { color: theme.text }]}>
                      {task.category}
                    </Text>
                  </View>
                  <View style={styles.infoRow}>
                    <Ionicons
                      name="notifications-outline"
                      size={18}
                      color={theme.deepSage}
                    />
                    <Text style={[styles.infoText, { color: theme.text }]}>
                      Reminder: {reminderLabel}
                    </Text>
                  </View>
                </View>
              </AnimatedCard>

              {/* Quick Reschedule */}
              <AnimatedCard delay={60} style={styles.card}>
                <Text style={[styles.label, { color: theme.text }]}>
                  Quick Reschedule
                </Text>
                <View style={styles.rescheduleRow}>
                  <Pressable
                    onPress={handleReschedulePlusOneHour}
                    style={[
                      styles.rescheduleBtn,
                      { backgroundColor: theme.softSage },
                    ]}>
                    <Ionicons name="time-outline" size={16} color={theme.deepSage} />
                    <Text style={[styles.rescheduleText, { color: theme.deepSage }]}>
                      +1 Hour
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={handleRescheduleTomorrowMorning}
                    style={[
                      styles.rescheduleBtn,
                      { backgroundColor: theme.softSage },
                    ]}>
                    <Ionicons name="sunny-outline" size={16} color={theme.deepSage} />
                    <Text style={[styles.rescheduleText, { color: theme.deepSage }]}>
                      Tomorrow 9 AM
                    </Text>
                  </Pressable>
                </View>
              </AnimatedCard>

              {/* Primary Actions */}
              <Pressable
                onPress={() => toggleComplete(task.id)}
                style={[
                  styles.primaryBtn,
                  {
                    backgroundColor: task.completed
                      ? theme.mutedGreen
                      : theme.deepSage,
                  },
                ]}>
                <Ionicons
                  name={
                    task.completed
                      ? 'refresh-outline'
                      : 'checkmark-circle-outline'
                  }
                  size={20}
                  color="#FFFFFF"
                />
                <Text style={styles.primaryBtnText}>
                  {task.completed ? 'Mark as Pending' : 'Mark as Complete'}
                </Text>
              </Pressable>

              <Pressable
                onPress={handleDelete}
                style={[
                  styles.deleteBtn,
                  {
                    backgroundColor: theme.isDark ? '#3A231F' : '#FBEAE5',
                  },
                ]}>
                <Ionicons name="trash-outline" size={19} color={theme.danger} />
                <Text style={[styles.deleteBtnText, { color: theme.danger }]}>
                  Delete Task
                </Text>
              </Pressable>
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topBarTitle: {
    fontSize: 18,
    fontFamily: Fonts.displaySemiBold,
  },
  editToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: Radius.pill,
  },
  editToggleText: {
    fontSize: 13,
    fontFamily: Fonts.sansBold,
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: 40,
    gap: Spacing.md,
  },
  card: {
    gap: Spacing.md,
  },
  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radius.pill,
  },
  statusText: {
    fontSize: 11.5,
    fontFamily: Fonts.sansBold,
  },
  detailTitle: {
    fontSize: 23,
    fontFamily: Fonts.displayBold,
    letterSpacing: -0.3,
  },
  detailDesc: {
    fontSize: 14.5,
    fontFamily: Fonts.sansRegular,
    lineHeight: 21,
  },
  divider: {
    height: 1,
  },
  infoList: {
    gap: Spacing.sm,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  infoText: {
    fontSize: 14.5,
    fontFamily: Fonts.sansMedium,
  },
  rescheduleRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  rescheduleBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: Radius.md,
  },
  rescheduleText: {
    fontSize: 13.5,
    fontFamily: Fonts.sansBold,
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 15,
    borderRadius: Radius.pill,
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontFamily: Fonts.sansBold,
  },
  deleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: Radius.pill,
  },
  deleteBtnText: {
    fontSize: 15,
    fontFamily: Fonts.sansBold,
  },
  fieldGroup: {
    gap: Spacing.sm,
  },
  label: {
    fontSize: 13.5,
    fontFamily: Fonts.sansSemiBold,
  },
  input: {
    borderWidth: 1,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: 12,
    fontSize: 15,
    fontFamily: Fonts.sansRegular,
  },
  textArea: {
    minHeight: 84,
  },
  missingWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  missingText: {
    fontSize: 16,
    fontWeight: '600',
  },
});
