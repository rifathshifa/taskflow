import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { CardShadow, Fonts, Radius, Spacing } from '@/constants/theme';
import { useTasks } from '@/context/TaskContext';
import { Task } from '@/types/task';
import { formatDisplayDate, formatDisplayTime } from '@/utils/date';

interface TaskCardProps {
  task: Task;
  index?: number;
  onPress: () => void;
  onToggleComplete: () => void;
  showDate?: boolean;
}

const PRIORITY_LABELS = {
  high: 'High',
  medium: 'Medium',
  low: 'Low',
} as const;

export function TaskCard({
  task,
  index = 0,
  onPress,
  onToggleComplete,
  showDate = false,
}: TaskCardProps) {
  const { theme } = useTasks();

  const priorityStyle = theme.priority[task.priority];
  const categoryColor = theme.categoryColors[task.category];

  return (
    <Animated.View entering={FadeInDown.duration(280).delay(Math.min(index * 45, 250))}>
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [
          styles.card,
          CardShadow,
          {
            backgroundColor: theme.surface,
            borderColor: theme.border,
            opacity: task.completed ? 0.72 : pressed ? 0.92 : 1,
            transform: [{ scale: pressed ? 0.985 : 1 }],
          },
        ]}>
        <Pressable
          onPress={onToggleComplete}
          hitSlop={10}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: task.completed }}
          accessibilityLabel={`Mark ${task.title} as ${task.completed ? 'incomplete' : 'complete'}`}
          style={[
            styles.checkbox,
            {
              borderColor: task.completed ? theme.deepSage : theme.mutedGreen,
              backgroundColor: task.completed ? theme.deepSage : 'transparent',
            },
          ]}>
          {task.completed && <Ionicons name="checkmark" size={14} color="#FFFFFF" />}
        </Pressable>

        <View style={styles.content}>
          <View style={styles.topRow}>
            <Text
              numberOfLines={1}
              style={[
                styles.title,
                {
                  color: theme.text,
                  textDecorationLine: task.completed ? 'line-through' : 'none',
                },
              ]}>
              {task.title}
            </Text>
            <View style={[styles.priorityBadge, { backgroundColor: priorityStyle.bg }]}>
              <Text style={[styles.priorityText, { color: priorityStyle.color }]}>
                {PRIORITY_LABELS[task.priority]}
              </Text>
            </View>
          </View>

          {!!task.description && (
            <Text
              numberOfLines={1}
              style={[styles.description, { color: theme.textMuted }]}>
              {task.description}
            </Text>
          )}

          <View style={styles.metaRow}>
            <View style={styles.metaGroup}>
              <Ionicons name="time-outline" size={13} color={theme.textMuted} />
              <Text style={[styles.metaText, { color: theme.textMuted }]}>
                {showDate ? `${formatDisplayDate(task.date)} · ` : ''}
                {formatDisplayTime(task.time)}
              </Text>
            </View>

            <View style={styles.metaGroup}>
              <View style={[styles.dot, { backgroundColor: categoryColor }]} />
              <Text style={[styles.metaText, { color: theme.textMuted }]}>
                {task.category}
              </Text>
            </View>

            {task.reminder !== 'none' && !task.completed && (
              <View style={styles.metaGroup}>
                <Ionicons name="notifications-outline" size={13} color={theme.deepSage} />
                {task.reminder === '10_min_before' && (
                  <Text style={[styles.reminderTag, { color: theme.deepSage }]}>-10m</Text>
                )}
              </View>
            )}
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
    gap: Spacing.md,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 8,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  content: {
    flex: 1,
    gap: 5,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  title: {
    flex: 1,
    fontSize: 14.5,
    fontFamily: Fonts.sansSemiBold,
    letterSpacing: -0.2,
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radius.pill,
  },
  priorityText: {
    fontSize: 11,
    fontFamily: Fonts.sansBold,
  },
  description: {
    fontSize: 13,
    fontFamily: Fonts.sansRegular,
    lineHeight: 18,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: Spacing.md,
    marginTop: 2,
  },
  metaGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 12,
    fontFamily: Fonts.sansMedium,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  reminderTag: {
    fontSize: 11,
    fontFamily: Fonts.sansBold,
  },
});
