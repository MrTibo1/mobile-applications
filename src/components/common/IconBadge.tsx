import { StyleSheet, View } from 'react-native';
import { Icon, type IconName } from '../primitives/Icon';
import { colors } from '../../theme/colors';
import { radius } from '../../theme/shapes';

interface IconBadgeProps {
  name: IconName;
}

/** An icon on a soft blue tile, used at the start of cards. */
export function IconBadge({ name }: IconBadgeProps) {
  return (
    <View style={styles.badge}>
      <Icon name={name} size={22} color={colors.primary} />
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md, backgroundColor: colors.primarySoft },
});
