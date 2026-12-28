import { Stack } from 'expo-router';
import { StyleSheet } from 'react-native';
import { colors } from '../../theme/colors';

/** Shows the signed-in pages between the header and the navigation, on the app background. */
export function PageStack() {
  return <Stack screenOptions={{ headerShown: false, animation: 'fade', contentStyle: styles.page }} />;
}

const styles = StyleSheet.create({
  page: { backgroundColor: colors.background },
});
