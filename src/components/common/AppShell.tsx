import type { PropsWithChildren, ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../../theme/colors';

interface AppShellProps extends PropsWithChildren {
  header: ReactNode;
}

/** The fixed header with the current page filling the rest of the screen. */
export function AppShell({ header, children }: AppShellProps) {
  return (
    <SafeAreaView style={styles.container}>
      {header}
      <View style={styles.page}>{children}</View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  page: { flex: 1 },
});
