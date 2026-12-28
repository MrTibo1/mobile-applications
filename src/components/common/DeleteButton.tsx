import { useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Text } from '../primitives/Text';
import { ConfirmDialog } from './ConfirmDialog';
import { colors } from '../../theme/colors';
import { radius } from '../../theme/shapes';

interface DeleteButtonProps {
  label: string;
  confirmTitle: string;
  confirmMessage: string;
  disabled?: boolean;
  onDelete: () => void;
}

/** A delete action that always asks for confirmation first. */
export function DeleteButton({
  label,
  confirmTitle,
  confirmMessage,
  disabled = false,
  onDelete,
}: DeleteButtonProps) {
  const [isConfirming, setIsConfirming] = useState(false);

  const confirmDelete = () => {
    setIsConfirming(false);
    onDelete();
  };

  return (
    <>
      <Pressable
        style={[styles.trigger, disabled && styles.disabled]}
        onPress={() => setIsConfirming(true)}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={label}
      >
        <Ionicons name="trash-outline" size={17} color={colors.danger} />
        <Text size="sm" weight="medium" tone="danger">{label}</Text>
      </Pressable>
      <ConfirmDialog
        visible={isConfirming}
        title={confirmTitle}
        message={confirmMessage}
        disabled={disabled}
        onCancel={() => setIsConfirming(false)}
        onConfirm={confirmDelete}
      />
    </>
  );
}

const styles = StyleSheet.create({
  trigger: { minHeight: 44, alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, borderRadius: radius.pill, backgroundColor: colors.dangerSoft },
  disabled: { opacity: 0.6 },
});
