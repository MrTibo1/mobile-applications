import { ActivityIndicator, StyleSheet } from 'react-native';
import { colors } from '../../theme/colors';

interface SpinnerProps {
  size?: 'small' | 'large';
  color?: string;
}

export function Spinner({ size = 'small', color }: SpinnerProps) {
  return <ActivityIndicator size={size} color={color ?? colors.primary} style={styles.base} />;
}

const styles = StyleSheet.create({
  base: { alignSelf: 'center' },
});
