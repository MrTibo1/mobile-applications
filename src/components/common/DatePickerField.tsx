import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { parseDateKey } from '../../utils/date';
import { Text } from '../primitives/Text';
import { CalendarDialog } from './CalendarDialog';

interface DatePickerFieldProps {
  label: string;
  /** The date as YYYY-MM-DD, or an empty string for none. */
  value: string;
  onChange: (value: string) => void;
  compact?: boolean;
  disabled?: boolean;
  onClose?: () => void;
}

/** Shows a date and opens a calendar to change or clear it. */
export function DatePickerField({
  label,
  value,
  onChange,
  compact = false,
  disabled = false,
  onClose,
}: DatePickerFieldProps) {
  const [isOpen, setIsOpen] = useState(false);
  const formattedValue = parseDateKey(value)?.toLocaleDateString() ?? '';
  const valueColor = compact ? '#176B5B' : '#17312B';

  const closePicker = () => {
    setIsOpen(false);
    onClose?.();
  };

  const confirmDate = (date: string) => {
    onChange(date);
    closePicker();
  };

  return (
    <View style={compact ? styles.compactField : styles.field}>
      {compact ? null : <Text size="sm" weight="medium">{label}</Text>}
      <Pressable
        style={[styles.dateButton, compact && styles.compactDateButton, disabled && styles.disabled]}
        onPress={() => setIsOpen(true)}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={formattedValue ? `${label}: ${formattedValue}` : `Set ${label.toLowerCase()}`}
      >
        <Text size={compact ? 'sm' : 'md'} color={formattedValue ? valueColor : '#69756F'}>
          {formattedValue || (compact ? 'Due date' : 'Select a date')}
        </Text>
        <Ionicons name="calendar-outline" size={20} color="#176B5B" />
      </Pressable>
      {isOpen ? (
        <CalendarDialog title={label} value={value} onConfirm={confirmDate} onClose={closePicker} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: 6 },
  compactField: { alignSelf: 'flex-start' },
  dateButton: { minHeight: 48, borderWidth: 1, borderColor: '#D5DED9', borderRadius: 9, paddingHorizontal: 14, paddingVertical: 11, backgroundColor: '#FFFFFF', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  compactDateButton: { minHeight: 40, alignSelf: 'flex-start', borderWidth: 0, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 6, backgroundColor: '#F3F7F5', gap: 6 },
  disabled: { opacity: 0.6 },
});
