import { StyleSheet, View } from 'react-native';
import { REPEAT_OPTIONS, type RepeatInterval } from '../../utils/repeat';
import { ChoiceChips } from '../common/ChoiceChips';
import { MutedText } from '../common/MutedText';

interface TaskRepeatPickerProps {
  value: RepeatInterval | null;
  disabled?: boolean;
  onChange: (value: RepeatInterval | null) => void;
}

/** Chooses how often a task comes back after it is completed. */
export function TaskRepeatPicker({ value, disabled, onChange }: TaskRepeatPickerProps) {
  return (
    <View style={styles.container}>
      <MutedText size="sm">Repeat</MutedText>
      <ChoiceChips
        accessibilityLabel="Repeat"
        options={REPEAT_OPTIONS}
        value={value}
        disabled={disabled}
        onChange={onChange}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 6 },
});
