import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ConfirmDialog } from '../common/ConfirmDialog';
import { Text } from '../primitives/Text';
import { colors } from '../../theme/colors';
import { radius } from '../../theme/shapes';

interface DeleteCompletedTasksButtonProps {
  completedTaskCount: number;
  isDeleting: boolean;
  disabled?: boolean;
  onDelete: () => void;
}

export function DeleteCompletedTasksButton({
  completedTaskCount,
  isDeleting,
  disabled = false,
  onDelete,
}: DeleteCompletedTasksButtonProps) {
  const [isConfirmationVisible, setIsConfirmationVisible] = useState(false);

  if (completedTaskCount === 0) return null;

  const confirmDelete = () => {
    setIsConfirmationVisible(false);
    onDelete();
  };

  return (
    <>
      <Pressable
        style={[styles.trigger, (isDeleting || disabled) && styles.disabled]}
        onPress={() => setIsConfirmationVisible(true)}
        disabled={isDeleting || disabled}
        accessibilityRole="button"
        accessibilityLabel={`Delete ${completedTaskCount} completed tasks`}
      >
        {isDeleting
          ? <ActivityIndicator size="small" color={colors.danger} />
          : <Ionicons name="trash-outline" size={17} color={colors.danger} />}
        <Text size="sm" weight="medium" tone="danger">
          {isDeleting ? 'Deleting…' : `Delete completed (${completedTaskCount})`}
        </Text>
      </Pressable>

      <ConfirmDialog
        visible={isConfirmationVisible}
        title="Delete completed tasks?"
        message={`This will permanently delete ${completedTaskCount} completed ${completedTaskCount === 1 ? 'task' : 'tasks'}.`}
        disabled={disabled || isDeleting}
        onCancel={() => setIsConfirmationVisible(false)}
        onConfirm={confirmDelete}
      />
    </>
  );
}

const styles = StyleSheet.create({
  trigger: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, borderRadius: radius.pill, backgroundColor: colors.dangerSoft },
  disabled: { opacity: 0.6 },
});
