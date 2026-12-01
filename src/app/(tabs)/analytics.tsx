import { Ionicons } from '@expo/vector-icons';
import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AnimatedCard } from '@/components/AnimatedCard';
import { ProgressBar } from '@/components/ProgressBar';
import { Radius, Spacing } from '@/constants/theme';
import { useTasks } from '@/context/TaskContext';
import { CATEGORIES, PRIORITIES } from '@/types/task';
import { getLast7Days, getTodayString } from '@/utils/date';

export default function AnalyticsScreen() {
  const { tasks, theme } = useTasks();
  const today = getTodayString();

  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.completed).length;
    const pending = total - completed;
    const overallRate = total === 0 ? 0 : Math.round((completed / total) * 100);

    const todays = tasks.filter((t) => t.date === today);
    const todayCompleted = todays.filter((t) => t.completed).length;
    const todayRate =
      todays.length === 0 ? 0 : Math.round((todayCompleted / todays.length) * 100);

    const last7 = getLast7Days().map((d) => {
      const dayTasks = tasks.filter((t) => t.date === d.date);
      const dayDone = dayTasks.filter((t) => t.completed).length;
      return {
        ...d,
        total: dayTasks.length,
        completed: dayDone,
      };
    });

    const weeklyTotal = last7.reduce((acc, d) => acc + d.total, 0);
    const weeklyCompleted = last7.reduce((acc, d) => acc + d.completed, 0);
    const weeklyRate =
      weeklyTotal === 0 ? 0 : Math.round((weeklyCompleted / weeklyTotal) * 100);
    const maxBar = Math.max(1, ...last7.map((d) => d.total));

    const byCategory = CATEGORIES.map((cat) => {
      const catTasks = tasks.filter((t) => t.category === cat);
      const catDone = catTasks.filter((t) => t.completed).length;
      return {
        category: cat,
        total: catTasks.length,
        completed: catDone,
        pct: catTasks.length === 0 ? 0 : Math.round((catDone / catTasks.length) * 100),
      };
    });

    const byPriority = PRIORITIES.map((p) => {
      const pTasks = tasks.filter((t) => t.priority === p);
      return {
        priority: p,
        total: pTasks.length,
        pending: pTasks.filter((t) => !t.completed).length,
      };
    });

    return {
      total,
      completed,
      pending,
      overallRate,
      todayCompleted,
      todayTotal: todays.length,
      todayRate,
      last7,
      weeklyTotal,
      weeklyCompleted,
      weeklyRate,
      maxBar,
      byCategory,
      byPriority,
    };
  }, [tasks, today]);

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safe, { backgroundColor: theme.background }]}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.text }]}>Analytics</Text>
          <Text style={[styles.subtitle, { color: theme.textMuted }]}>
            Daily and weekly productivity insights
          </Text>
        </View>

        {/* Top Summary Grid */}
        <View style={styles.gridRow}>
          <AnimatedCard variant="sage" style={styles.statCard}>
            <View style={[styles.iconCircle, { backgroundColor: theme.surface }]}>
              <Ionicons name="sunny-outline" size={18} color={theme.deepSage} />
            </View>
            <Text style={[styles.statValue, { color: theme.text }]}>
              {stats.todayRate}%
            </Text>
            <Text style={[styles.statLabel, { color: theme.textMuted }]}>
              Today ({stats.todayCompleted}/{stats.todayTotal})
            </Text>
          </AnimatedCard>

          <AnimatedCard delay={50} style={styles.statCard}>
            <View style={[styles.iconCircle, { backgroundColor: theme.softSage }]}>
              <Ionicons name="trending-up-outline" size={18} color={theme.deepSage} />
            </View>
            <Text style={[styles.statValue, { color: theme.text }]}>
              {stats.weeklyRate}%
            </Text>
            <Text style={[styles.statLabel, { color: theme.textMuted }]}>
              7-Day Rate ({stats.weeklyCompleted}/{stats.weeklyTotal})
            </Text>
          </AnimatedCard>
        </View>

        <View style={styles.gridRow}>
          <AnimatedCard delay={90} style={styles.statCard}>
            <Text style={[styles.statValue, { color: theme.deepSage }]}>
              {stats.completed}
            </Text>
            <Text style={[styles.statLabel, { color: theme.textMuted }]}>
              Total Completed
            </Text>
          </AnimatedCard>

          <AnimatedCard delay={120} style={styles.statCard}>
            <Text style={[styles.statValue, { color: theme.text }]}>
              {stats.pending}
            </Text>
            <Text style={[styles.statLabel, { color: theme.textMuted }]}>
              Pending Tasks
            </Text>
          </AnimatedCard>
        </View>

        {/* 7-Day Activity Chart */}
        <AnimatedCard delay={150} style={styles.sectionCard}>
          <View style={styles.cardHeader}>
            <Text style={[styles.cardTitle, { color: theme.text }]}>
              7-Day Activity
            </Text>
            <Text style={[styles.cardMeta, { color: theme.textMuted }]}>
              Completed / Scheduled
            </Text>
          </View>

          <View style={styles.chartRow}>
            {stats.last7.map((day) => {
              const totalH = Math.max(8, Math.round((day.total / stats.maxBar) * 110));
              const doneH =
                day.total === 0
                  ? 0
                  : Math.round((day.completed / day.total) * totalH);
              const isToday = day.date === today;

              return (
                <View key={day.date} style={styles.barCol}>
                  <Text style={[styles.barCount, { color: theme.textMuted }]}>
                    {day.completed}/{day.total}
                  </Text>
                  <View
                    style={[
                      styles.barTrack,
                      {
                        height: totalH,
                        backgroundColor: theme.softSage,
                      },
                    ]}>
                    <View
                      style={[
                        styles.barFill,
                        {
                          height: doneH,
                          backgroundColor: theme.deepSage,
                        },
                      ]}
                    />
                  </View>
                  <Text
                    style={[
                      styles.barLabel,
                      {
                        color: isToday ? theme.deepSage : theme.textMuted,
                        fontWeight: isToday ? '700' : '500',
                      },
                    ]}>
                    {day.label}
                  </Text>
                </View>
              );
            })}
          </View>
        </AnimatedCard>

        {/* Category Breakdown */}
        <AnimatedCard delay={190} style={styles.sectionCard}>
          <Text style={[styles.cardTitle, { color: theme.text }]}>
            By Category
          </Text>
          <View style={styles.breakdownList}>
            {stats.byCategory.map((item) => (
              <View key={item.category} style={styles.breakdownItem}>
                <View style={styles.breakdownRow}>
                  <View style={styles.catLabelWrap}>
                    <View
                      style={[
                        styles.catDot,
                        { backgroundColor: theme.categoryColors[item.category] },
                      ]}
                    />
                    <Text style={[styles.catName, { color: theme.text }]}>
                      {item.category}
                    </Text>
                  </View>
                  <Text style={[styles.catMeta, { color: theme.textMuted }]}>
                    {item.completed}/{item.total} ({item.pct}%)
                  </Text>
                </View>
                <ProgressBar percentage={item.pct} height={7} />
              </View>
            ))}
          </View>
        </AnimatedCard>

        {/* Priority Distribution */}
        <AnimatedCard delay={220} style={styles.sectionCard}>
          <Text style={[styles.cardTitle, { color: theme.text }]}>
            Pending by Priority
          </Text>
          <View style={styles.priorityRow}>
            {stats.byPriority.map((item) => {
              const pTheme = theme.priority[item.priority];
              return (
                <View
                  key={item.priority}
                  style={[styles.priorityBox, { backgroundColor: pTheme.bg }]}>
                  <Text style={[styles.priorityNum, { color: pTheme.color }]}>
                    {item.pending}
                  </Text>
                  <Text style={[styles.priorityName, { color: pTheme.color }]}>
                    {item.priority.toUpperCase()}
                  </Text>
                </View>
              );
            })}
          </View>
        </AnimatedCard>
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
  gridRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  statCard: {
    flex: 1,
    gap: 6,
  },
  iconCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  statLabel: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  sectionCard: {
    gap: Spacing.md,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardTitle: {
    fontSize: 16.5,
    fontWeight: '700',
  },
  cardMeta: {
    fontSize: 12,
    fontWeight: '500',
  },
  chartRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 156,
    paddingTop: 12,
  },
  barCol: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 6,
  },
  barCount: {
    fontSize: 10.5,
    fontWeight: '600',
  },
  barTrack: {
    width: 22,
    borderRadius: Radius.sm,
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  barFill: {
    width: '100%',
    borderRadius: Radius.sm,
  },
  barLabel: {
    fontSize: 12,
  },
  breakdownList: {
    gap: Spacing.md,
  },
  breakdownItem: {
    gap: 6,
  },
  breakdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  catLabelWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  catDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
  },
  catName: {
    fontSize: 14,
    fontWeight: '600',
  },
  catMeta: {
    fontSize: 12.5,
    fontWeight: '500',
  },
  priorityRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  priorityBox: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: Radius.md,
    gap: 2,
  },
  priorityNum: {
    fontSize: 20,
    fontWeight: '800',
  },
  priorityName: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
});

