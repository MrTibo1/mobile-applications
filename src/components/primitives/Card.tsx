import { View, Pressable, StyleSheet } from 'react-native';
import { colors } from '../../theme/colors';
import { radius, raised } from '../../theme/shapes';

interface CardProps {
  children: React.ReactNode;
  onPress?: () => void;
  variant?: 'section' | 'listItem' | 'callout' | 'warning';
}

export function Card({ children, onPress, variant = 'section' }: CardProps) {
  const cardStyle = [styles.base, styles[variant]];
  if (onPress !== undefined) {
    return (
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [cardStyle, pressed && styles.pressed]}
        accessibilityRole="button"
      >
        {children}
      </Pressable>
    );
  }

  return <View style={cardStyle}>{children}</View>;
}

const styles = StyleSheet.create({
  base: { gap: 10 },
  section: { padding: 18, borderRadius: radius.lg, backgroundColor: colors.surface, ...raised },
  listItem: { padding: 14, borderRadius: radius.md, backgroundColor: colors.surface, ...raised },
  callout: { padding: 18, borderRadius: radius.lg, backgroundColor: colors.primarySoft },
  warning: { padding: 16, borderRadius: radius.md, backgroundColor: colors.dangerSoft },
  pressed: { opacity: 0.72 },
});
