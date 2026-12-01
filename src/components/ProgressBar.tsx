import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { Radius } from '@/constants/theme';
import { useTasks } from '@/context/TaskContext';

interface ProgressBarProps {
  /** Value between 0 and 100 */
  percentage: number;
  height?: number;
}

export function ProgressBar({ percentage, height = 10 }: ProgressBarProps) {
  const { theme } = useTasks();
  const clamped = Math.max(0, Math.min(100, percentage));
  const progress = useSharedValue(clamped);

  useEffect(() => {
    progress.value = withTiming(clamped, { duration: 450 });
  }, [clamped, progress]);

  const fillStyle = useAnimatedStyle(() => ({
    width: `${progress.value}%`,
  }));

  return (
    <View
      style={[
        styles.track,
        {
          height,
          backgroundColor: theme.isDark ? theme.surfaceElevated : '#CFE3DA',
        },
      ]}>
      <Animated.View
        style={[
          styles.fill,
          { backgroundColor: theme.deepSage },
          fillStyle,
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    width: '100%',
    borderRadius: Radius.pill,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: Radius.pill,
  },
});

