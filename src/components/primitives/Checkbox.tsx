import { Pressable, View, StyleSheet } from 'react-native';
import { Text } from './Text';
import { colors } from '../../theme/colors';

interface CheckboxProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

export function Checkbox({ label, checked, onChange }: CheckboxProps) {
  return (
    <Pressable onPress={() => onChange(!checked)} style={styles.container}>
      <View style={[styles.box, checked && styles.boxChecked]}>
        {checked && <Text size="sm" weight="bold" tone="inverse">✓</Text>}
      </View>
      <Text size="md">{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 10 },
  box: { width: 20, height: 20, borderWidth: 1.5, borderColor: colors.controlBorderLight, borderRadius: 5, alignItems: 'center', justifyContent: 'center' },
  boxChecked: { borderColor: colors.primary, backgroundColor: colors.primary },
});
