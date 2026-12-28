import { ActivityIndicator, Pressable, StyleSheet } from 'react-native';
import { Icon, type IconName } from '../primitives/Icon';
import { Text } from '../primitives/Text';
import { colors, textTones } from '../../theme/colors';
import { radius } from '../../theme/shapes';

interface StyledButtonProps {
  label: string;
  onPress: () => void;
  icon?: IconName;
  variant?: 'primary' | 'secondary' | 'danger';
  isLoading?: boolean;
  disabled?: boolean;
  testID?: string;
}

export function StyledButton({
  label,
  onPress,
  icon,
  variant = 'primary',
  isLoading = false,
  disabled = false,
  testID,
}: StyledButtonProps) {
  const isDisabled = disabled || isLoading;
  const tone = variant === 'secondary' ? 'primary' : 'inverse';

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.base,
        styles[variant],
        isDisabled && styles.disabled,
        pressed && !isDisabled && styles.pressed,
      ]}
      testID={testID}
      accessibilityRole="button"
    >
      {isLoading ? <ActivityIndicator color={textTones[tone]} /> : (
        <>
          {icon ? <Icon name={icon} size={20} color={textTones[tone]} /> : null}
          <Text weight="bold" tone={tone}>{label}</Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { minHeight: 50, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: 18, paddingVertical: 12, borderRadius: radius.md },
  primary: { backgroundColor: colors.primary },
  secondary: { backgroundColor: colors.primarySoft },
  danger: { backgroundColor: colors.danger },
  disabled: { opacity: 0.6 },
  pressed: { opacity: 0.84 },
});
