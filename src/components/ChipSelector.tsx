import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Radius, Spacing } from '@/constants/theme';
import { useTasks } from '@/context/TaskContext';

export interface ChipOption<T extends string> {
  value: T;
  label: string;
}

interface ChipSelectorProps<T extends string> {
  options: ChipOption<T>[];
  selected: T;
  onSelect: (value: T) => void;
  scrollable?: boolean;
}

export function ChipSelector<T extends string>({
  options,
  selected,
  onSelect,
  scrollable = false,
}: ChipSelectorProps<T>) {
  const { theme } = useTasks();

  const chips = options.map((opt) => {
    const isSelected = opt.value === selected;
    return (
      <Pressable
        key={opt.value}
        onPress={() => onSelect(opt.value)}
        style={[
          styles.chip,
          {
            backgroundColor: isSelected ? theme.deepSage : theme.surface,
            borderColor: isSelected ? theme.deepSage : theme.border,
          },
        ]}>
        <Text
          style={[
            styles.chipText,
            { color: isSelected ? '#F0F5EF' : theme.textMuted },
          ]}>
          {opt.label}
        </Text>
      </Pressable>
    );
  });

  if (scrollable) {
    return (
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollRow}>
        {chips}
      </ScrollView>
    );
  }

  return <View style={styles.wrapRow}>{chips}</View>;
}

const styles = StyleSheet.create({
  scrollRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    paddingVertical: 2,
  },
  wrapRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: Radius.pill,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
  },
});

