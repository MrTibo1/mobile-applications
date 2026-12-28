import { StyleSheet, View } from 'react-native';
import { Text } from '../primitives/Text';
import { colors } from '../../theme/colors';
import { radius } from '../../theme/shapes';

interface FeedbackMessageProps {
  message: string;
  tone?: 'error' | 'success';
}

export function FeedbackMessage({ message, tone = 'error' }: FeedbackMessageProps) {
  if (!message) return null;

  return (
    <View style={[styles.container, styles[tone]]} accessibilityRole="alert">
      <Text size="sm" tone={tone === 'error' ? 'danger' : 'primary'}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { borderRadius: radius.sm, paddingHorizontal: 12, paddingVertical: 10 },
  error: { backgroundColor: colors.dangerSoft },
  success: { backgroundColor: colors.primarySoft },
});
