import { Ionicons } from '@expo/vector-icons';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import React, { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useTasks } from '@/context/TaskContext';
import {
  formatDisplayDate,
  formatDisplayTime,
  parseLocalDateTime,
  toLocalDateString,
  toLocalTimeString,
} from '@/utils/date';

interface DateTimeFieldProps {
  date: string;
  time: string;
  onChangeDate: (date: string) => void;
  onChangeTime: (time: string) => void;
}

export function DateTimeField({
  date,
  time,
  onChangeDate,
  onChangeTime,
}: DateTimeFieldProps) {
  const { theme } = useTasks();
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);

  const currentValue = parseLocalDateTime(date, time);

  const handleDateChange = (_event: DateTimePickerEvent, selected?: Date) => {
    if (Platform.OS === 'android') setShowDatePicker(false);
    if (selected) {
      onChangeDate(toLocalDateString(selected));
    }
  };

  const handleTimeChange = (_event: DateTimePickerEvent, selected?: Date) => {
    if (Platform.OS === 'android') setShowTimePicker(false);
    if (selected) {
      onChangeTime(toLocalTimeString(selected));
    }
  };

  if (Platform.OS === 'web') {
    return (
      <View style={styles.row}>
        <View
          style={[
            styles.fieldButton,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}>
          <Ionicons name="calendar-outline" size={18} color={theme.deepSage} />
          <View style={{ flex: 1 }}>
            <Text style={[styles.label, { color: theme.textMuted }]}>Date (YYYY-MM-DD)</Text>
            <TextInput
              value={date}
              onChangeText={(val) => {
                if (/^\d{0,4}(-\d{0,2}){0,2}$/.test(val)) onChangeDate(val);
              }}
              placeholder="2026-12-01"
              placeholderTextColor={theme.textMuted}
              style={[styles.value, styles.webInput, { color: theme.text }]}
            />
          </View>
        </View>

        <View
          style={[
            styles.fieldButton,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}>
          <Ionicons name="time-outline" size={18} color={theme.deepSage} />
          <View style={{ flex: 1 }}>
            <Text style={[styles.label, { color: theme.textMuted }]}>Time (HH:mm)</Text>
            <TextInput
              value={time}
              onChangeText={(val) => {
                if (/^\d{0,2}:?\d{0,2}$/.test(val)) onChangeTime(val);
              }}
              placeholder="14:30"
              placeholderTextColor={theme.textMuted}
              style={[styles.value, styles.webInput, { color: theme.text }]}
            />
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <Pressable
          onPress={() => setShowDatePicker(true)}
          style={[
            styles.fieldButton,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}>
          <Ionicons name="calendar-outline" size={18} color={theme.deepSage} />
          <View>
            <Text style={[styles.label, { color: theme.textMuted }]}>Date</Text>
            <Text style={[styles.value, { color: theme.text }]}>
              {formatDisplayDate(date)}
            </Text>
          </View>
        </Pressable>

        <Pressable
          onPress={() => setShowTimePicker(true)}
          style={[
            styles.fieldButton,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}>
          <Ionicons name="time-outline" size={18} color={theme.deepSage} />
          <View>
            <Text style={[styles.label, { color: theme.textMuted }]}>Time</Text>
            <Text style={[styles.value, { color: theme.text }]}>
              {formatDisplayTime(time)}
            </Text>
          </View>
        </Pressable>
      </View>

      {showDatePicker && (
        <View style={styles.pickerWrapper}>
          <DateTimePicker
            value={currentValue}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={handleDateChange}
          />
          {Platform.OS === 'ios' && (
            <Pressable
              onPress={() => setShowDatePicker(false)}
              style={[styles.doneBtn, { backgroundColor: theme.deepSage }]}>
              <Text style={styles.doneText}>Done</Text>
            </Pressable>
          )}
        </View>
      )}

      {showTimePicker && (
        <View style={styles.pickerWrapper}>
          <DateTimePicker
            value={currentValue}
            mode="time"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={handleTimeChange}
          />
          {Platform.OS === 'ios' && (
            <Pressable
              onPress={() => setShowTimePicker(false)}
              style={[styles.doneBtn, { backgroundColor: theme.deepSage }]}>
              <Text style={styles.doneText}>Done</Text>
            </Pressable>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.sm,
  },
  row: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  fieldButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: 12,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  label: {
    fontSize: 11,
    fontFamily: Fonts.sansSemiBold,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  value: {
    fontSize: 14,
    fontFamily: Fonts.sansSemiBold,
    marginTop: 1,
  },
  webInput: {
    paddingVertical: 0,
    outlineStyle: 'none' as unknown as undefined,
  },
  pickerWrapper: {
    marginTop: Spacing.xs,
    alignItems: 'center',
  },
  doneBtn: {
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: Radius.pill,
    marginTop: 4,
  },
  doneText: {
    color: '#FFF9F0',
    fontWeight: '600',
    fontSize: 13,
  },
});
