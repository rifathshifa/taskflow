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

import { ChipOption, ChipSelector } from '@/components/ChipSelector';
import { ProgressBar } from '@/components/ProgressBar';
import { TaskCard } from '@/components/TaskCard';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useTasks } from '@/context/TaskContext';
import { FilterOption, Priority, SortOption, Task } from '@/types/task';
import { getGreeting, getTodayString } from '@/utils/date';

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

function formatShortHeaderDate(): string {
  return new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });
}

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
            <Text style={[styles.greeting, { color: theme.accentPink }]}>
              {getGreeting()}
            </Text>
            <Text style={[styles.dateSub, { color: theme.textMuted }]}>
              {formatShortHeaderDate()}
            </Text>
          </View>

          <Pressable
            onPress={() => router.push('/(tabs)/add')}
            style={({ pressed }) => [
              styles.quickAddBtn,
              { backgroundColor: theme.deepSage, opacity: pressed ? 0.85 : 1 },
            ]}>
            <Ionicons name="add" size={18} color="#FFFFFF" />
            <Text style={styles.quickAddText}>New</Text>
          </Pressable>
        </View>

        {/* Slim Progress Header */}
        {todayStats.total === 0 ? (
          <View
            style={[
              styles.compactFlowBar,
              { backgroundColor: theme.surfaceElevated, borderColor: theme.border },
            ]}>
            <View style={styles.compactFlowLeft}>
              <Ionicons name="leaf-outline" size={16} color={theme.deepSage} />
              <Text style={[styles.compactFlowText, { color: theme.text }]}>
                Today&apos;s Flow · No tasks scheduled
              </Text>
            </View>
            <Text style={[styles.compactFlowPct, { color: theme.accentPink }]}>0%</Text>
          </View>
        ) : (
          <View
            style={[
              styles.progressCard,
              { backgroundColor: theme.surfaceElevated, borderColor: theme.border },
            ]}>
            <View style={styles.progressHeader}>
              <Text style={[styles.progressTitle, { color: theme.accentPink }]}>
                Today&apos;s Flow
              </Text>
              <Text style={[styles.percentText, { color: theme.accentPink }]}>
                {todayStats.percentage}%
              </Text>
            </View>

            <ProgressBar percentage={todayStats.percentage} height={6} />

            <View style={styles.statsRow}>
              <Text style={[styles.statText, { color: theme.textMuted }]}>
                <Text style={{ color: theme.deepSage, fontWeight: '700' }}>
                  {todayStats.completed}
                </Text>{' '}
                Done
              </Text>
              <Text style={[styles.statDivider, { color: theme.border }]}>·</Text>
              <Text style={[styles.statText, { color: theme.textMuted }]}>
                <Text style={{ color: theme.text, fontWeight: '700' }}>
                  {todayStats.pending}
                </Text>{' '}
                Pending
              </Text>
            </View>
          </View>
        )}

        {/* Search & Sort Bar */}
        <View style={styles.searchRow}>
          <View
            style={[
              styles.searchBox,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}>
            <Ionicons name="search-outline" size={17} color={theme.textMuted} />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search tasks..."
              placeholderTextColor={theme.textMuted}
              style={[styles.searchInput, { color: theme.text }]}
            />
            {searchQuery.length > 0 && (
              <Pressable onPress={() => setSearchQuery('')} hitSlop={8}>
                <Ionicons name="close-circle" size={17} color={theme.textMuted} />
              </Pressable>
            )}
          </View>

          <Pressable
            onPress={cycleSort}
            style={[
              styles.sortBtn,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}>
            <Ionicons name="swap-vertical-outline" size={16} color={theme.deepSage} />
            <Text style={[styles.sortText, { color: theme.text }]}>
              {currentSortLabel}
            </Text>
          </Pressable>
        </View>

        {/* Filter Pills */}
        <ChipSelector
          options={FILTER_OPTIONS}
          selected={filter}
          onSelect={setFilter}
          scrollable
        />

        {/* Today's Tasks */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: theme.accentPink }]}>
              Today&apos;s Tasks
            </Text>
            <Text style={[styles.sectionCount, { color: theme.accentPink }]}>
              {todayTasks.length}
            </Text>
          </View>

          {todayTasks.length === 0 ? (
            <View
              style={[
                styles.unifiedEmpty,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}>
              <Ionicons name="checkmark-done-outline" size={20} color={theme.deepSage} />
              <Text style={[styles.unifiedEmptyTitle, { color: theme.text }]}>
                No tasks for today
              </Text>
              {(searchQuery || filter !== 'all') && (
                <Text style={[styles.unifiedEmptySub, { color: theme.textMuted }]}>
                  Try clearing your search or filter.
                </Text>
              )}
            </View>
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
            <Text style={[styles.sectionTitle, { color: theme.accentPink }]}>
              Upcoming Tasks
            </Text>
            <Text style={[styles.sectionCount, { color: theme.accentPink }]}>
              {upcomingTasks.length}
            </Text>
          </View>

          {upcomingTasks.length === 0 ? (
            <Text style={[styles.inlineEmptyCaption, { color: theme.textMuted }]}>
              No upcoming tasks
            </Text>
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
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.xl,
    gap: Spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  headerText: {
    flex: 1,
    gap: 2,
  },
  greeting: {
    fontSize: 26,
    fontFamily: Fonts.displayBold,
    letterSpacing: -0.3,
  },
  dateSub: {
    fontSize: 13.5,
    fontFamily: Fonts.sansMedium,
  },
  quickAddBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: Radius.pill,
  },
  quickAddText: {
    color: '#FFFFFF',
    fontSize: 13.5,
    fontFamily: Fonts.sansBold,
  },
  compactFlowBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingVertical: 12,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  compactFlowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  compactFlowText: {
    fontSize: 13.5,
    fontFamily: Fonts.sansSemiBold,
  },
  compactFlowPct: {
    fontSize: 13.5,
    fontFamily: Fonts.sansBold,
  },
  progressCard: {
    padding: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
    gap: 10,
  },
  progressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  progressTitle: {
    fontSize: 16,
    fontFamily: Fonts.displaySemiBold,
  },
  percentText: {
    fontSize: 15,
    fontFamily: Fonts.sansBold,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  statText: {
    fontSize: 13,
    fontFamily: Fonts.sansMedium,
  },
  statDivider: {
    fontSize: 14,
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
    paddingHorizontal: 12,
    height: 44,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    fontFamily: Fonts.sansRegular,
    paddingVertical: 0,
  },
  sortBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    height: 44,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  sortText: {
    fontSize: 13,
    fontFamily: Fonts.sansSemiBold,
  },
  section: {
    gap: Spacing.sm,
    marginTop: 4,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: Fonts.displaySemiBold,
  },
  sectionCount: {
    fontSize: 13,
    fontFamily: Fonts.sansSemiBold,
  },
  unifiedEmpty: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: Spacing.md,
    paddingVertical: 14,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  unifiedEmptyTitle: {
    fontSize: 14,
    fontFamily: Fonts.sansSemiBold,
  },
  unifiedEmptySub: {
    fontSize: 12.5,
    fontFamily: Fonts.sansRegular,
  },
  inlineEmptyCaption: {
    fontSize: 13.5,
    fontFamily: Fonts.sansRegular,
    paddingVertical: 4,
  },
  taskList: {
    gap: Spacing.sm,
  },
});
