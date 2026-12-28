import type { PropsWithChildren } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Icon } from '../primitives/Icon';
import { Text } from '../primitives/Text';
import { FormPanel } from './FormPanel';
import { colors } from '../../theme/colors';
import { radius } from '../../theme/shapes';

/** The page around the login and register forms: the app's name above a panel. */
export function AuthLayout({ children }: PropsWithChildren) {
  return (
    <SafeAreaView style={styles.page}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.brand}>
          <View style={styles.logo}>
            <Icon name="home" size={34} color={colors.primary} />
          </View>
          <Text size="xl" weight="bold" tone="inverse" align="center">House Manager</Text>
        </View>
        <FormPanel>{children}</FormPanel>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.primary },
  content: { flexGrow: 1, justifyContent: 'center', padding: 20, gap: 24 },
  brand: { alignItems: 'center', gap: 12 },
  logo: { width: 68, height: 68, alignItems: 'center', justifyContent: 'center', borderRadius: radius.lg, backgroundColor: colors.surface },
});
