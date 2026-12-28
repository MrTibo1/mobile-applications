import { Pressable, StyleSheet } from 'react-native';
import { Icon } from '../primitives/Icon';
import { colors } from '../../theme/colors';
import { radius } from '../../theme/shapes';

interface CompletionToggleProps {
  isCompleted: boolean;
  accessibilityLabel: string;
  disabled?: boolean;
  onToggle: () => void;
}

/** The round checkbox in front of a task or shopping item. */
export function CompletionToggle({ isCompleted, accessibilityLabel, disabled = false, onToggle }: CompletionToggleProps) {
  return (
    <Pressable
      style={[styles.circle, isCompleted && styles.completed, disabled && styles.disabled]}
      onPress={onToggle}
      disabled={disabled}
      hitSlop={10}
      role="checkbox"
      aria-checked={isCompleted}
      accessibilityLabel={accessibilityLabel}
    >
      {isCompleted ? <Icon name="checkmark" size={18} color={colors.surface} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  circle: { width: 28, height: 28, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: colors.textMuted, borderRadius: radius.pill },
  completed: { borderColor: colors.primary, backgroundColor: colors.primary },
  disabled: { opacity: 0.6 },
});
