import type { PropsWithChildren, ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { colors } from '../../theme/colors';

interface AppShellProps extends PropsWithChildren {
  header: ReactNode;
  footer?: ReactNode;
}

/** The fixed header and footer with the current page filling the space between them. */
export function AppShell({ header, footer, children }: AppShellProps) {
  return (
    <View style={styles.container}>
      {header}
      <View style={styles.page}>{children}</View>
      {footer}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  page: { flex: 1 },
});
