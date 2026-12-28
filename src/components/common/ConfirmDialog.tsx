import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '../primitives/Text';
import { Dialog } from './Dialog';
import { colors } from '../../theme/colors';
import { radius } from '../../theme/shapes';

interface ConfirmDialogProps {
  visible: boolean;
  title: string;
  message: string;
  disabled?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

/** Asks for confirmation before something is deleted. */
export function ConfirmDialog({
  visible,
  title,
  message,
  disabled = false,
  onCancel,
  onConfirm,
}: ConfirmDialogProps) {
  return (
    <Dialog visible={visible} title={title} description={message} onClose={onCancel}>
      <View style={styles.actions}>
        <Pressable style={styles.cancelButton} onPress={onCancel} accessibilityRole="button">
          <Text weight="medium" tone="muted">Cancel</Text>
        </Pressable>
        <Pressable
          style={styles.deleteButton}
          onPress={onConfirm}
          disabled={disabled}
          accessibilityRole="button"
          accessibilityState={{ disabled }}
        >
          <Text weight="bold" tone="inverse">Delete</Text>
        </Pressable>
      </View>
    </Dialog>
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', gap: 10 },
  cancelButton: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 14 },
  deleteButton: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 18, borderRadius: radius.sm, backgroundColor: colors.danger },
});
