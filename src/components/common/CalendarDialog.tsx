import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { parseDateKey, toDateKey } from '../../utils/date';
import { Text } from '../primitives/Text';
import { Dialog } from './Dialog';
import { colors } from '../../theme/colors';
import { radius } from '../../theme/shapes';

interface CalendarDialogProps {
  title: string;
  /** The current date as YYYY-MM-DD, or an empty string for none. */
  value: string;
  /** Receives the chosen date, or an empty string when it was cleared. */
  onConfirm: (value: string) => void;
  onClose: () => void;
}

const WEEK_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const WEEKS_SHOWN = 6;

/** The days of a month in weeks from Monday to Sunday; null marks a cell outside the month. */
function getMonthWeeks(year: number, month: number): (Date | null)[][] {
  const mondayOffset = (new Date(year, month, 1).getDay() + 6) % 7;
  return Array.from({ length: WEEKS_SHOWN }, (_, week) =>
    WEEK_DAYS.map((_name, weekDay) => {
      const date = new Date(year, month, week * 7 + weekDay - mondayOffset + 1);
      return date.getMonth() === month ? date : null;
    }));
}

/** Lets the member pick a day from a month calendar. Show it only while choosing, so it starts fresh. */
export function CalendarDialog({ title, value, onConfirm, onClose }: CalendarDialogProps) {
  const [selectedDate, setSelectedDate] = useState(value);
  const [visibleMonth, setVisibleMonth] = useState(() => {
    const initialDate = parseDateKey(value) ?? new Date();
    return new Date(initialDate.getFullYear(), initialDate.getMonth(), 1);
  });
  const year = visibleMonth.getFullYear();
  const month = visibleMonth.getMonth();
  const today = toDateKey(new Date());

  const renderDay = (date: Date | null, weekDay: number) => {
    if (!date) return <View key={WEEK_DAYS[weekDay]} style={styles.dayCell} />;
    const dateKey = toDateKey(date);
    const isSelected = selectedDate === dateKey;
    return (
      <Pressable
        key={WEEK_DAYS[weekDay]}
        style={[styles.dayCell, dateKey === today && styles.today, isSelected && styles.selectedDay]}
        onPress={() => setSelectedDate(dateKey)}
        accessibilityRole="button"
        accessibilityLabel={date.toLocaleDateString()}
        accessibilityState={{ selected: isSelected }}
      >
        <Text size="sm" weight={isSelected ? 'bold' : 'normal'} tone={isSelected ? 'inverse' : 'default'}>
          {date.getDate()}
        </Text>
      </Pressable>
    );
  };

  return (
    <Dialog title={title} description="Choose a date" closeLabel="Close date picker" onClose={onClose}>
      <View style={styles.monthNavigation}>
        <Pressable
          style={styles.monthButton}
          onPress={() => setVisibleMonth(new Date(year, month - 1, 1))}
          accessibilityRole="button"
          accessibilityLabel="Previous month"
        >
          <Ionicons name="chevron-back" size={20} color={colors.text} />
        </Pressable>
        <Text weight="bold">{visibleMonth.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</Text>
        <Pressable
          style={styles.monthButton}
          onPress={() => setVisibleMonth(new Date(year, month + 1, 1))}
          accessibilityRole="button"
          accessibilityLabel="Next month"
        >
          <Ionicons name="chevron-forward" size={20} color={colors.text} />
        </Pressable>
      </View>

      <View style={styles.calendar}>
        <View style={styles.weekRow}>
          {WEEK_DAYS.map((day) => <Text key={day} size="sm" tone="muted" style={styles.weekDay}>{day}</Text>)}
        </View>
        {getMonthWeeks(year, month).map((week, index) => (
          <View key={index} style={styles.weekRow}>{week.map(renderDay)}</View>
        ))}
      </View>

      <View style={styles.footer}>
        <Pressable onPress={() => onConfirm('')} accessibilityRole="button">
          <Text weight="medium" tone="primary">Clear</Text>
        </Pressable>
        <View style={styles.footerActions}>
          <Pressable style={styles.cancelButton} onPress={onClose} accessibilityRole="button">
            <Text weight="medium" tone="muted">Cancel</Text>
          </Pressable>
          <Pressable
            style={[styles.confirmButton, !selectedDate && styles.disabledButton]}
            onPress={() => onConfirm(selectedDate)}
            disabled={!selectedDate}
            accessibilityRole="button"
          >
            <Text weight="bold" tone="inverse">Done</Text>
          </Pressable>
        </View>
      </View>
    </Dialog>
  );
}

const styles = StyleSheet.create({
  monthNavigation: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  monthButton: { width: 40, height: 40, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primarySoft },
  calendar: { gap: 4 },
  weekRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 4 },
  weekDay: { flex: 1, textAlign: 'center' },
  dayCell: { flex: 1, aspectRatio: 1, minHeight: 36, maxHeight: 44, alignItems: 'center', justifyContent: 'center', borderRadius: radius.sm },
  today: { borderWidth: 1, borderColor: colors.primary },
  selectedDay: { backgroundColor: colors.primary, borderColor: colors.primary },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  footerActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  cancelButton: { minHeight: 42, justifyContent: 'center', paddingHorizontal: 12 },
  confirmButton: { minHeight: 42, justifyContent: 'center', paddingHorizontal: 18, borderRadius: radius.sm, backgroundColor: colors.primary },
  disabledButton: { opacity: 0.45 },
});
