import { StyleSheet, Switch, View } from 'react-native';
import { Text } from '../primitives/Text';
import { colors } from '../../theme/colors';

interface PreferenceSwitchProps {
  label: string;
  description: string;
  value: boolean;
  onChange: (value: boolean) => void;
  disabled: boolean;
  error: string;
}

export function PreferenceSwitch({ label, description, value, onChange, disabled, error }: PreferenceSwitchProps) {
  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <View style={styles.copy}>
          <Text weight="bold">{label}</Text>
          <Text size="sm" tone="muted">{description}</Text>
        </View>
        <Switch
          value={value}
          onValueChange={onChange}
          disabled={disabled}
          accessibilityLabel={label}
          trackColor={{ false: colors.border, true: colors.primarySoft }}
          thumbColor={value ? colors.primary : colors.surface}
        />
      </View>
      {error ? <Text size="sm" tone="danger">{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 8 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  copy: { flex: 1, gap: 4 },
});
