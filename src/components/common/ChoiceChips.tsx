import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '../primitives/Text';
import { colors } from '../../theme/colors';
import { radius } from '../../theme/shapes';

interface ChoiceChipsProps<Value> {
  /** Says what is being chosen, for screen readers. */
  accessibilityLabel: string;
  options: { value: Value; label: string }[];
  value: Value;
  disabled?: boolean;
  onChange: (value: Value) => void;
}

/** A row of rounded buttons of which exactly one is chosen. */
export function ChoiceChips<Value extends string | null>({
  accessibilityLabel,
  options,
  value,
  disabled = false,
  onChange,
}: ChoiceChipsProps<Value>) {
  return (
    <View style={[styles.row, disabled && styles.disabled]} role="radiogroup" accessibilityLabel={accessibilityLabel}>
      {options.map((option) => {
        const isSelected = option.value === value;
        return (
          <Pressable
            key={option.label}
            style={[styles.chip, isSelected && styles.selected]}
            onPress={() => { if (!isSelected) onChange(option.value); }}
            disabled={disabled}
            role="radio"
            aria-checked={isSelected}
          >
            <Text size="sm" weight="medium" tone={isSelected ? 'inverse' : 'primary'}>{option.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: { minHeight: 38, justifyContent: 'center', paddingHorizontal: 12, borderRadius: radius.pill, backgroundColor: colors.primarySoft },
  selected: { backgroundColor: colors.primary },
  disabled: { opacity: 0.6 },
});
