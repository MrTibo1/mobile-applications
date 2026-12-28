import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { colors } from '../../theme/colors';

interface LoadingStateProps {
  inline?: boolean;
}

export function LoadingState({ inline = false }: LoadingStateProps) {
  return (
    <View style={[styles.container, inline && styles.inline]}>
      <ActivityIndicator size="large" color={inline ? colors.primary : colors.surface} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primary },
  inline: { flex: 1, minHeight: 220, backgroundColor: 'transparent' },
});
