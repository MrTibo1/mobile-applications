import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { parseDateKey } from '../../utils/date';
import { Text } from '../primitives/Text';
import { CalendarDialog } from './CalendarDialog';
import { colors } from '../../theme/colors';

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
  const valueTone = compact ? 'primary' : 'default';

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
        <Text size={compact ? 'sm' : 'md'} tone={formattedValue ? valueTone : 'subtle'}>
          {formattedValue || (compact ? 'Due date' : 'Select a date')}
        </Text>
        <Ionicons name="calendar-outline" size={20} color={colors.primary} />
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
  dateButton: { minHeight: 48, borderWidth: 1, borderColor: colors.inputBorder, borderRadius: 9, paddingHorizontal: 14, paddingVertical: 11, backgroundColor: colors.surface, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  compactDateButton: { minHeight: 40, alignSelf: 'flex-start', borderWidth: 0, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 6, backgroundColor: colors.surfaceTint, gap: 6 },
  disabled: { opacity: 0.6 },
});
