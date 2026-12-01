import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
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
import { EmptyState } from '@/components/EmptyState';
import { ProgressBar } from '@/components/ProgressBar';
import { TaskCard } from '@/components/TaskCard';
import { CardShadow, Radius, Spacing } from '@/constants/theme';
import { useTasks } from '@/context/TaskContext';
import { FilterOption, Priority, SortOption, Task } from '@/types/task';
import { formatFullDate, getGreeting, getTodayString } from '@/utils/date';

const FILTER_OPTIONS: ChipOption<FilterOption>[] = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'completed', label: 'Completed' },
  { value: 'high', label: 'High' },
  { value: 'medium', label: 'Medium' },
  { value: 'low', label: 'Low' },
];

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: 'time', label: 'Time' },
  { value: 'priority', label: 'Priority' },
  { value: 'created', label: 'Newest' },
];

const PRIORITY_RANK: Record<Priority, number> = {
  high: 0,
  medium: 1,
  low: 2,
};

export default function HomeScreen() {
  const router = useRouter();
  const { tasks, theme, toggleComplete } = useTasks();

  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<FilterOption>('all');
  const [sortBy, setSortBy] = useState<SortOption>('time');

  const today = getTodayString();

  const todayStats = useMemo(() => {
    const todays = tasks.filter((t) => t.date === today);
    const completed = todays.filter((t) => t.completed).length;
    const total = todays.length;
    const pending = total - completed;
    const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);
    return { total, completed, pending, percentage };
  }, [tasks, today]);

  const { todayTasks, upcomingTasks } = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const matches = tasks.filter((t) => {
      if (q) {
        const hay = `${t.title} ${t.description} ${t.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (filter === 'pending') return !t.completed;
      if (filter === 'completed') return t.completed;
      if (filter === 'high' || filter === 'medium' || filter === 'low') {
        return t.priority === filter;
      }
      return true;
    });

    const sorter = (a: Task, b: Task) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      if (sortBy === 'priority') {
        const diff = PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
        if (diff !== 0) return diff;
      }
      if (sortBy === 'created') {
        return b.createdAt.localeCompare(a.createdAt);
      }
      const dateCmp = a.date.localeCompare(b.date);
      if (dateCmp !== 0) return dateCmp;
      return a.time.localeCompare(b.time);
    };

    const todays = matches.filter((t) => t.date === today).sort(sorter);
    const upcoming = matches.filter((t) => t.date > today).sort(sorter);
    return { todayTasks: todays, upcomingTasks: upcoming };
  }, [tasks, searchQuery, filter, sortBy, today]);

  const cycleSort = () => {
    const idx = SORT_OPTIONS.findIndex((o) => o.value === sortBy);
    const next = SORT_OPTIONS[(idx + 1) % SORT_OPTIONS.length];
    setSortBy(next.value);
  };

  const currentSortLabel = SORT_OPTIONS.find((o) => o.value === sortBy)?.label ?? 'Time';

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safe, { backgroundColor: theme.background }]}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled">
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerText}>
            <Text style={[styles.greeting, { color: theme.text }]}>
              {getGreeting()}
            </Text>
            <Text style={[styles.dateSub, { color: theme.textMuted }]}>
              {formatFullDate(today)}
            </Text>
          </View>

          <Pressable
            onPress={() => router.push('/(tabs)/add')}
            style={[styles.quickAddBtn, { backgroundColor: theme.deepSage }]}>
            <Ionicons name="add" size={20} color="#F0F5EF" />
            <Text style={styles.quickAddText}>New</Text>
          </Pressable>
        </View>

        {/* Daily Progress Summary Card */}
        <AnimatedCard variant="sage" style={styles.progressCard}>
          <View style={styles.progressHeader}>
            <View>
              <Text style={[styles.progressEyebrow, { color: theme.deepSage }]}>
                TODAY&apos;S FLOW
              </Text>
              <Text style={[styles.progressTitle, { color: theme.text }]}>
                {todayStats.total === 0
                  ? 'No tasks scheduled today'
                  : `${todayStats.completed} of ${todayStats.total} completed`}
              </Text>
            </View>
            <View
              style={[
                styles.percentBadge,
                { backgroundColor: theme.surface },
              ]}>
              <Text style={[styles.percentText, { color: theme.deepSage }]}>
                {todayStats.percentage}%
              </Text>
            </View>
          </View>

          <ProgressBar percentage={todayStats.percentage} height={10} />

          <View style={styles.statsRow}>
            <View style={styles.statPill}>
              <Ionicons name="checkmark-circle" size={16} color={theme.deepSage} />
              <Text style={[styles.statText, { color: theme.text }]}>
                {todayStats.completed} Done
              </Text>
            </View>
            <View style={styles.statPill}>
              <Ionicons name="ellipse-outline" size={16} color={theme.textMuted} />
              <Text style={[styles.statText, { color: theme.text }]}>
                {todayStats.pending} Pending
              </Text>
            </View>
          </View>
        </AnimatedCard>

        {/* Search & Sort Bar */}
        <View style={styles.searchRow}>
          <View
            style={[
              styles.searchBox,
              CardShadow,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}>
            <Ionicons name="search-outline" size={18} color={theme.textMuted} />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search tasks, notes, categories..."
              placeholderTextColor={theme.textMuted}
              style={[styles.searchInput, { color: theme.text }]}
            />
            {searchQuery.length > 0 && (
              <Pressable onPress={() => setSearchQuery('')} hitSlop={8}>
                <Ionicons name="close-circle" size={18} color={theme.textMuted} />
              </Pressable>
            )}
          </View>

          <Pressable
            onPress={cycleSort}
            style={[
              styles.sortBtn,
              CardShadow,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}>
            <Ionicons name="swap-vertical-outline" size={16} color={theme.deepSage} />
            <Text style={[styles.sortText, { color: theme.text }]}>
              {currentSortLabel}
            </Text>
          </Pressable>
        </View>

        {/* Filter Chips */}
        <ChipSelector
          options={FILTER_OPTIONS}
          selected={filter}
          onSelect={setFilter}
          scrollable
        />

        {/* Today's Tasks */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>
              Today&apos;s Tasks
            </Text>
            <Text style={[styles.sectionCount, { color: theme.textMuted }]}>
              {todayTasks.length}
            </Text>
          </View>

          {todayTasks.length === 0 ? (
            <EmptyState
              icon="leaf-outline"
              title="Nothing here yet"
              subtitle={
                searchQuery || filter !== 'all'
                  ? 'Try adjusting your search or filter.'
                  : 'Tap "New" to schedule a task for today.'
              }
            />
          ) : (
            <View style={styles.taskList}>
              {todayTasks.map((task, idx) => (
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
        </View>

        {/* Upcoming Tasks */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>
              Upcoming Tasks
            </Text>
            <Text style={[styles.sectionCount, { color: theme.textMuted }]}>
              {upcomingTasks.length}
            </Text>
          </View>

          {upcomingTasks.length === 0 ? (
            <EmptyState
              icon="calendar-clear-outline"
              title="Clear horizon"
              subtitle="No upcoming tasks match your current view."
            />
          ) : (
            <View style={styles.taskList}>
              {upcomingTasks.map((task, idx) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  index={idx}
                  showDate
                  onPress={() => router.push(`/task/${task.id}`)}
                  onToggleComplete={() => toggleComplete(task.id)}
                />
              ))}
            </View>
          )}
        </View>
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
    marginBottom: 4,
  },
  headerText: {
    flex: 1,
    gap: 2,
  },
  greeting: {
    fontSize: 26,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  dateSub: {
    fontSize: 13.5,
    fontWeight: '500',
  },
  quickAddBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: Radius.pill,
  },
  quickAddText: {
    color: '#F0F5EF',
    fontSize: 14,
    fontWeight: '700',
  },
  progressCard: {
    gap: Spacing.md,
  },
  progressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  progressEyebrow: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: 2,
  },
  progressTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  percentBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Radius.pill,
  },
  percentText: {
    fontSize: 15,
    fontWeight: '800',
  },
  statsRow: {
    flexDirection: 'row',
    gap: Spacing.lg,
  },
  statPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statText: {
    fontSize: 13.5,
    fontWeight: '600',
  },
  searchRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    alignItems: 'center',
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.md,
    height: 46,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    paddingVertical: 0,
  },
  sortBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    height: 46,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  sortText: {
    fontSize: 13,
    fontWeight: '600',
  },
  section: {
    gap: Spacing.sm,
    marginTop: 6,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  sectionCount: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  taskList: {
    gap: Spacing.sm,
  },
});

