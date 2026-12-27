import type { PropsWithChildren } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Text } from '../primitives/Text';
import { colors } from '../../theme/colors';

interface DialogProps extends PropsWithChildren {
  visible?: boolean;
  title: string;
  description?: string;
  /** Adds a close button with this accessibility label next to the title. */
  closeLabel?: string;
  /** Called by the close button, the back button and a tap outside the dialog. */
  onClose: () => void;
}

/** The frame shared by every pop-up: dimmed background, panel and title. */
export function Dialog({
  visible = true,
  title,
  description,
  closeLabel,
  onClose,
  children,
}: DialogProps) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.dialog} onPress={(event) => event.stopPropagation()}>
          <View style={styles.header}>
            <View style={styles.heading}>
              <Text size="lg" weight="bold">{title}</Text>
              {description ? <Text tone="muted">{description}</Text> : null}
            </View>
            {closeLabel ? (
              <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel={closeLabel}>
                <Ionicons name="close" size={24} color={colors.textMuted} />
              </Pressable>
            ) : null}
          </View>
          {children}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: colors.backdrop, justifyContent: 'center', alignItems: 'center', padding: 16 },
  dialog: { width: '100%', maxWidth: 400, padding: 22, gap: 16, borderRadius: 14, backgroundColor: colors.surface, elevation: 8, shadowColor: colors.shadow, shadowOpacity: 0.12, shadowRadius: 18, shadowOffset: { width: 0, height: 6 } },
  header: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  heading: { flex: 1, gap: 6 },
});
