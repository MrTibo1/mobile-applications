import { StyleSheet, View } from 'react-native';
import { Icon } from '../primitives/Icon';
import { Text } from '../primitives/Text';
import { colors } from '../../theme/colors';
import { radius } from '../../theme/shapes';

interface OfflineNoticeProps {
  isOnline: boolean;
}

export function OfflineNotice({ isOnline }: OfflineNoticeProps) {
  if (isOnline) return null;

  return (
    <View style={styles.container} accessibilityRole="alert">
      <Icon name="cloud-offline-outline" size={20} color={colors.surface} />
      <Text size="sm" weight="medium" tone="inverse" style={styles.message}>
        Cannot reach the server. Changes requiring a connection are unavailable.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { maxWidth: 720, alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 10, marginHorizontal: 20, paddingHorizontal: 14, paddingVertical: 10, borderRadius: radius.md, backgroundColor: colors.text },
  message: { flexShrink: 1 },
});
