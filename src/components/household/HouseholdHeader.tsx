import { Alert, Pressable, StyleSheet, View } from 'react-native';
import { router, type Href } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuthStore } from '../../state/useAuthStore';
import { getErrorMessage } from '../../utils/errors';
import { Icon } from '../primitives/Icon';
import { Text } from '../primitives/Text';
import { colors } from '../../theme/colors';
import { MAX_CONTENT_WIDTH, radius } from '../../theme/shapes';

interface HouseholdHeaderProps {
  householdName: string | null;
  userName?: string;
}

export function HouseholdHeader({ householdName, userName }: HouseholdHeaderProps) {
  const insets = useSafeAreaInsets();
  const logout = useAuthStore((state) => state.logout);

  const handleLogout = async () => {
    try {
      await logout();
      router.replace('/login');
    } catch (error) {
      Alert.alert('Unable to log out', getErrorMessage(error, 'Please try again.'));
    }
  };

  return (
    <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
      <View style={styles.content}>
        <View style={styles.title}>
          <Text size="lg" weight="bold" tone="inverse" numberOfLines={1}>{householdName ?? 'Your household'}</Text>
          <Text size="sm" tone="inverseMuted" numberOfLines={1}>{userName ? `Hi, ${userName}` : 'Household'}</Text>
        </View>
        <Pressable
          style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}
          onPress={() => router.navigate('/profile' as Href)}
          accessibilityRole="button"
          accessibilityLabel="Profile"
        >
          <Icon name="person-circle-outline" size={28} color={colors.surface} />
        </Pressable>
        <Pressable
          style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}
          onPress={() => { void handleLogout(); }}
          accessibilityRole="button"
          accessibilityLabel="Log out"
        >
          <Icon name="log-out-outline" color={colors.surface} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingBottom: 14, borderBottomLeftRadius: radius.lg, borderBottomRightRadius: radius.lg, backgroundColor: colors.primary },
  content: { width: '100%', maxWidth: MAX_CONTENT_WIDTH, alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 4, paddingLeft: 20, paddingRight: 10 },
  title: { flex: 1 },
  iconButton: { width: 46, height: 46, alignItems: 'center', justifyContent: 'center', borderRadius: radius.pill },
  pressed: { opacity: 0.6 },
});
