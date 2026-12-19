import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { TaskCard } from '@/components/TaskCard';
import { Fonts, Radius, Spacing } from '@/constants/theme';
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
          <Text style={[styles.title, { color: theme.accentPink }]}>Calendar</Text>
          <Pressable
            onPress={jumpToday}
            style={[
              styles.todayBtn,
              { backgroundColor: theme.softSage, borderColor: theme.border },
            ]}>
            <Text style={[styles.todayBtnText, { color: theme.accentPink }]}>
              Today
            </Text>
          </Pressable>
        </View>

        {/* Flat Monthly Calendar Grid */}
        <View
          style={[
            styles.calendarCard,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}>
          <View style={styles.monthBar}>
            <Pressable
              onPress={goPrevMonth}
              hitSlop={10}
              style={[styles.navBtn, { borderColor: theme.border }]}>
              <Ionicons name="chevron-back" size={17} color={theme.text} />
            </Pressable>
            <Text style={[styles.monthTitle, { color: theme.text }]}>
              {monthLabel}
            </Text>
            <Pressable
              onPress={goNextMonth}
              hitSlop={10}
              style={[styles.navBtn, { borderColor: theme.border }]}>
              <Ionicons name="chevron-forward" size={17} color={theme.text} />
            </Pressable>
          </View>

          <View style={styles.weekRow}>
            {WEEKDAYS.map((day) => (
              <Text
                key={day}
                style={[styles.weekdayLabel, { color: theme.textMuted }]}>
                {day}
              </Text>
            ))}
          </View>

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
                      backgroundColor: theme.accentPink,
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
                          ? '#FFFFFF'
                          : isToday
                            ? theme.accentPink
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
                            ? '#FFFFFF'
                            : hasPending
                              ? theme.deepSage
                              : theme.accentPink,
                        },
                      ]}
                    />
                  )}
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Selected Date Header */}
        <View style={styles.selectedHeader}>
          <Text style={[styles.selectedTitle, { color: theme.accentPink }]}>
            {formatFullDate(selectedDate)}
          </Text>
          <Text style={[styles.selectedCount, { color: theme.textMuted }]}>
            {selectedDayTasks.length} {selectedDayTasks.length === 1 ? 'task' : 'tasks'}
          </Text>
        </View>

        {selectedDayTasks.length === 0 ? (
          <View
            style={[
              styles.emptyRow,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}>
            <Text style={[styles.emptyRowText, { color: theme.textMuted }]}>
              No tasks scheduled
            </Text>
            <Pressable
              onPress={() =>
                router.push({
                  pathname: '/(tabs)/add',
                  params: { date: selectedDate },
                })
              }
              hitSlop={8}>
              <Text style={[styles.inlineAddText, { color: theme.deepSage }]}>
                + Add
              </Text>
            </Pressable>
          </View>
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
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.xl,
    gap: Spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 26,
    fontFamily: Fonts.displayBold,
    letterSpacing: -0.3,
  },
  todayBtn: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: Radius.pill,
    borderWidth: 1,
  },
  todayBtnText: {
    fontSize: 13,
    fontFamily: Fonts.sansSemiBold,
  },
  calendarCard: {
    padding: Spacing.md,
    borderRadius: Radius.lg,
    borderWidth: 1,
    gap: Spacing.sm,
  },
  monthBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  navBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthTitle: {
    fontSize: 17,
    fontFamily: Fonts.displaySemiBold,
  },
  weekRow: {
    flexDirection: 'row',
    marginBottom: 2,
  },
  weekdayLabel: {
    width: '14.285%',
    textAlign: 'center',
    fontSize: 12,
    fontFamily: Fonts.sansSemiBold,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: '14.285%',
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  dayText: {
    fontSize: 14,
    fontFamily: Fonts.sansMedium,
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
  },
  selectedTitle: {
    fontSize: 17,
    fontFamily: Fonts.displaySemiBold,
  },
  selectedCount: {
    fontSize: 13,
    fontFamily: Fonts.sansMedium,
  },
  emptyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingVertical: 14,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  emptyRowText: {
    fontSize: 14,
    fontFamily: Fonts.sansRegular,
  },
  inlineAddText: {
    fontSize: 14,
    fontFamily: Fonts.sansBold,
  },
  taskList: {
    gap: Spacing.sm,
  },
});
