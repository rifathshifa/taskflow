import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AnimatedCard } from '@/components/AnimatedCard';
import { EmptyState } from '@/components/EmptyState';
import { TaskCard } from '@/components/TaskCard';
import { Radius, Spacing } from '@/constants/theme';
import { useTasks } from '@/context/TaskContext';
import { formatFullDate, getMonthDaysGrid, getTodayString } from '@/utils/date';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function CalendarScreen() {
  const router = useRouter();
  const { tasks, theme, toggleComplete } = useTasks();

  const today = getTodayString();
  const now = new Date();
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());
  const [selectedDate, setSelectedDate] = useState(today);

  const monthLabel = useMemo(() => {
    return new Date(viewYear, viewMonth, 1).toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric',
    });
  }, [viewYear, viewMonth]);

  const grid = useMemo(
    () => getMonthDaysGrid(viewYear, viewMonth),
    [viewYear, viewMonth]
  );

  const tasksByDate = useMemo(() => {
    const map: Record<string, { total: number; pending: number }> = {};
    for (const t of tasks) {
      if (!map[t.date]) map[t.date] = { total: 0, pending: 0 };
      map[t.date].total += 1;
      if (!t.completed) map[t.date].pending += 1;
    }
    return map;
  }, [tasks]);

  const selectedDayTasks = useMemo(() => {
    return tasks
      .filter((t) => t.date === selectedDate)
      .sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        return a.time.localeCompare(b.time);
      });
  }, [tasks, selectedDate]);

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const jumpToday = () => {
    const d = new Date();
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth());
    setSelectedDate(today);
  };

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safe, { backgroundColor: theme.background }]}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.text }]}>Calendar</Text>
          <Pressable
            onPress={jumpToday}
            style={[styles.todayBtn, { backgroundColor: theme.softSage }]}>
            <Text style={[styles.todayBtnText, { color: theme.deepSage }]}>
              Today
            </Text>
          </Pressable>
        </View>

        {/* Month Card */}
        <AnimatedCard style={styles.calendarCard}>
          <View style={styles.monthBar}>
            <Pressable
              onPress={goPrevMonth}
              hitSlop={10}
              style={[styles.navBtn, { backgroundColor: theme.surfaceElevated }]}>
              <Ionicons name="chevron-back" size={18} color={theme.text} />
            </Pressable>
            <Text style={[styles.monthTitle, { color: theme.text }]}>
              {monthLabel}
            </Text>
            <Pressable
              onPress={goNextMonth}
              hitSlop={10}
              style={[styles.navBtn, { backgroundColor: theme.surfaceElevated }]}>
              <Ionicons name="chevron-forward" size={18} color={theme.text} />
            </Pressable>
          </View>

          {/* Weekday Headers */}
          <View style={styles.weekRow}>
            {WEEKDAYS.map((day) => (
              <Text
                key={day}
                style={[styles.weekdayLabel, { color: theme.textMuted }]}>
                {day}
              </Text>
            ))}
          </View>

          {/* Days Grid */}
          <View style={styles.grid}>
            {grid.map((dateStr, idx) => {
              if (!dateStr) {
                return <View key={`empty-${idx}`} style={styles.dayCell} />;
              }
              const dayNum = Number(dateStr.split('-')[2]);
              const isSelected = dateStr === selectedDate;
              const isToday = dateStr === today;
              const info = tasksByDate[dateStr];
              const hasTasks = !!info && info.total > 0;
              const hasPending = !!info && info.pending > 0;

              return (
                <Pressable
                  key={dateStr}
                  onPress={() => setSelectedDate(dateStr)}
                  style={[
                    styles.dayCell,
                    isSelected && {
                      backgroundColor: theme.deepSage,
                      borderRadius: Radius.sm,
                    },
                    !isSelected &&
                      isToday && {
                        backgroundColor: theme.softSage,
                        borderRadius: Radius.sm,
                      },
                  ]}>
                  <Text
                    style={[
                      styles.dayText,
                      {
                        color: isSelected
                          ? '#F0F5EF'
                          : isToday
                            ? theme.deepSage
                            : theme.text,
                        fontWeight: isSelected || isToday ? '700' : '500',
                      },
                    ]}>
                    {dayNum}
                  </Text>
                  {hasTasks && (
                    <View
                      style={[
                        styles.dot,
                        {
                          backgroundColor: isSelected
                            ? '#F0F5EF'
                            : hasPending
                              ? theme.deepSage
                              : theme.mutedGreen,
                        },
                      ]}
                    />
                  )}
                </Pressable>
              );
            })}
          </View>
        </AnimatedCard>

        {/* Selected Date Tasks */}
        <View style={styles.selectedHeader}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.selectedTitle, { color: theme.text }]}>
              {formatFullDate(selectedDate)}
            </Text>
            <Text style={[styles.selectedSub, { color: theme.textMuted }]}>
              {selectedDayTasks.length}{' '}
              {selectedDayTasks.length === 1 ? 'task' : 'tasks'} scheduled
            </Text>
          </View>

          <Pressable
            onPress={() =>
              router.push({
                pathname: '/(tabs)/add',
                params: { date: selectedDate },
              })
            }
            style={[styles.addForDayBtn, { backgroundColor: theme.deepSage }]}>
            <Ionicons name="add" size={18} color="#F0F5EF" />
            <Text style={styles.addForDayText}>Add</Text>
          </Pressable>
        </View>

        {selectedDayTasks.length === 0 ? (
          <EmptyState
            icon="calendar-outline"
            title="No tasks on this day"
            subtitle="Tap Add to schedule something for this date."
          />
        ) : (
          <View style={styles.taskList}>
            {selectedDayTasks.map((task, idx) => (
              <TaskCard
                key={task.id}
                task={task}
                index={idx}
                onPress={() => router.push(`/task/${task.id}`)}
                onToggleComplete={() => toggleComplete(task.id)}
              />
            ))}
          </View>
        )}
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  todayBtn: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: Radius.pill,
  },
  todayBtnText: {
    fontSize: 13,
    fontWeight: '700',
  },
  calendarCard: {
    gap: Spacing.md,
  },
  monthBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  navBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  weekRow: {
    flexDirection: 'row',
  },
  weekdayLabel: {
    width: '14.285%',
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '600',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: '14.285%',
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  dayText: {
    fontSize: 14,
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 3,
  },
  selectedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
    gap: Spacing.sm,
  },
  selectedTitle: {
    fontSize: 16.5,
    fontWeight: '700',
  },
  selectedSub: {
    fontSize: 12.5,
    fontWeight: '500',
  },
  addForDayBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: Radius.pill,
  },
  addForDayText: {
    color: '#F0F5EF',
    fontSize: 13,
    fontWeight: '700',
  },
  taskList: {
    gap: Spacing.sm,
  },
});

