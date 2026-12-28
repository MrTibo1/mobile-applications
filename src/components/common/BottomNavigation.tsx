import { useEffect, useState } from 'react';
import { Keyboard, Pressable, StyleSheet, View } from 'react-native';
import { router, usePathname, type Href } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, type IconName } from '../primitives/Icon';
import { Text } from '../primitives/Text';
import { colors } from '../../theme/colors';
import { MAX_CONTENT_WIDTH, radius } from '../../theme/shapes';

interface NavigationTab {
  label: string;
  path: string;
  icon: IconName;
  activeIcon: IconName;
}

const TABS: NavigationTab[] = [
  { label: 'Overview', path: '/', icon: 'home-outline', activeIcon: 'home' },
  { label: 'Tasks', path: '/tasks', icon: 'checkmark-circle-outline', activeIcon: 'checkmark-circle' },
  { label: 'Shopping', path: '/shopping', icon: 'cart-outline', activeIcon: 'cart' },
  { label: 'Stock', path: '/stock', icon: 'cube-outline', activeIcon: 'cube' },
];

function isTabActive(tab: NavigationTab, pathname: string): boolean {
  return tab.path === '/' ? pathname === '/' : pathname.startsWith(tab.path);
}

function useIsKeyboardVisible(): boolean {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const showListener = Keyboard.addListener('keyboardDidShow', () => setIsVisible(true));
    const hideListener = Keyboard.addListener('keyboardDidHide', () => setIsVisible(false));
    return () => {
      showListener.remove();
      hideListener.remove();
    };
  }, []);

  return isVisible;
}

/** The main navigation at the bottom of the screen. Hidden while typing, to leave room for the page. */
export function BottomNavigation() {
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const isKeyboardVisible = useIsKeyboardVisible();

  if (isKeyboardVisible) return null;

  return (
    <View style={[styles.bar, { paddingBottom: insets.bottom + 6 }]}>
      <View style={styles.tabs} accessibilityRole="tablist">
        {TABS.map((tab) => {
          const isActive = isTabActive(tab, pathname);
          return (
            <Pressable
              key={tab.path}
              style={styles.tab}
              onPress={() => router.replace(tab.path as Href)}
              accessibilityRole="tab"
              accessibilityLabel={tab.label}
              accessibilityState={{ selected: isActive }}
            >
              <View style={[styles.icon, isActive && styles.activeIcon]}>
                <Icon
                  name={isActive ? tab.activeIcon : tab.icon}
                  color={isActive ? colors.primary : colors.textMuted}
                />
              </View>
              <Text size="sm" weight={isActive ? 'bold' : 'medium'} tone={isActive ? 'primary' : 'muted'} numberOfLines={1}>
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { paddingTop: 8, borderTopWidth: 1, borderTopColor: colors.border, backgroundColor: colors.surface },
  tabs: { width: '100%', maxWidth: MAX_CONTENT_WIDTH, alignSelf: 'center', flexDirection: 'row', paddingHorizontal: 8 },
  tab: { flex: 1, minHeight: 52, alignItems: 'center', justifyContent: 'center', gap: 2 },
  // Needs a background from the start: Android ignores the corners of one that is added later.
  icon: { width: 60, height: 32, alignItems: 'center', justifyContent: 'center', borderRadius: radius.pill, backgroundColor: colors.surface },
  activeIcon: { backgroundColor: colors.primarySoft },
});
