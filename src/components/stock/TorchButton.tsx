import { Pressable, StyleSheet } from 'react-native';
import { Icon } from '../primitives/Icon';
import { colors } from '../../theme/colors';
import { radius } from '../../theme/shapes';

interface TorchButtonProps {
  isOn: boolean;
  onToggle: () => void;
}

/** Switches the phone's light on or off, shown in the corner of the camera. */
export function TorchButton({ isOn, onToggle }: TorchButtonProps) {
  return (
    <Pressable
      style={[styles.button, isOn && styles.on]}
      onPress={onToggle}
      role="switch"
      aria-checked={isOn}
      accessibilityLabel="Flash"
    >
      <Icon name={isOn ? 'flash' : 'flash-off'} color={isOn ? colors.surface : colors.primary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { position: 'absolute', right: 12, bottom: 12, width: 48, height: 48, alignItems: 'center', justifyContent: 'center', borderRadius: radius.pill, backgroundColor: colors.surface },
  on: { backgroundColor: colors.primary },
});
