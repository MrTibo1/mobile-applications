import { View, StyleSheet } from 'react-native';
import { Text } from './Text';
import { colors, type TextTone } from '../../theme/colors';

type BadgeVariant = 'default' | 'success' | 'warning' | 'error';

interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
}

const VARIANT_TONES: Record<BadgeVariant, TextTone> = {
  default: 'muted',
  success: 'primary',
  warning: 'primary',
  error: 'danger',
};

export function Badge({ label, variant = 'default' }: BadgeProps) {
  return (
    <View style={[styles.base, styles[variant]]}>
      <Text size="sm" weight="medium" tone={VARIANT_TONES[variant]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  default: {
    backgroundColor: colors.primarySoft,
  },
  success: {
    backgroundColor: colors.primarySoft,
  },
  warning: {
    backgroundColor: colors.primarySoft,
  },
  error: {
    backgroundColor: colors.dangerSoft,
  },
});
