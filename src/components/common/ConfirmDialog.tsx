import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { Text } from '../primitives/Text';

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
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <Pressable style={styles.backdrop} onPress={onCancel}>
        <Pressable style={styles.dialog} onPress={(event) => event.stopPropagation()}>
          <Text size="lg" weight="bold">{title}</Text>
          <Text color="#52606D">{message}</Text>
          <View style={styles.actions}>
            <Pressable style={styles.cancelButton} onPress={onCancel} accessibilityRole="button">
              <Text weight="medium" color="#52606D">Cancel</Text>
            </Pressable>
            <Pressable
              style={styles.deleteButton}
              onPress={onConfirm}
              disabled={disabled}
              accessibilityRole="button"
              accessibilityState={{ disabled }}
            >
              <Text weight="bold" color="#FFFFFF">Delete</Text>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(17, 24, 39, 0.4)', justifyContent: 'center', alignItems: 'center', padding: 16 },
  dialog: { width: '100%', maxWidth: 400, padding: 20, gap: 16, borderRadius: 18, backgroundColor: '#FFFFFF', elevation: 10, shadowColor: '#111827', shadowOpacity: 0.18, shadowRadius: 20, shadowOffset: { width: 0, height: 8 } },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', gap: 10 },
  cancelButton: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 14 },
  deleteButton: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 18, borderRadius: 10, backgroundColor: '#B42318' },
});
