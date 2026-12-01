import React from 'react';
import { StyleProp, StyleSheet, ViewStyle } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { CardShadow, Radius, Spacing } from '@/constants/theme';
import { useTasks } from '@/context/TaskContext';

interface AnimatedCardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  delay?: number;
  variant?: 'surface' | 'sage';
}

export function AnimatedCard({
  children,
  style,
  delay = 0,
  variant = 'surface',
}: AnimatedCardProps) {
  const { theme } = useTasks();

  return (
    <Animated.View
      entering={FadeInDown.duration(320).delay(delay)}
      style={[
        styles.card,
        CardShadow,
        {
          backgroundColor: variant === 'sage' ? theme.softSage : theme.surface,
          borderColor: variant === 'sage' ? 'transparent' : theme.border,
        },
        style,
      ]}>
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
  },
});

