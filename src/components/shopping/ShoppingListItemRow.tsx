import { Pressable, StyleSheet, View } from 'react-native';
import type { ShoppingListItem } from '../../services/shoppingService';
import { Card } from '../primitives/Card';
import { CompletionToggle } from '../common/CompletionToggle';
import { EditableListText } from '../common/EditableListText';
import { Icon } from '../primitives/Icon';
import { Text } from '../primitives/Text';
import { colors } from '../../theme/colors';
import { radius } from '../../theme/shapes';

interface ShoppingListItemRowProps {
  item: ShoppingListItem;
  disabled?: boolean;
  onToggle: () => void;
  onEdit: (name: string) => Promise<boolean>;
  onDelete: () => void;
  /** Starts moving a checked item into stock (Story_011). */
  onMoveToStock: () => void;
}

export function ShoppingListItemRow({
  item,
  disabled = false,
  onToggle,
  onEdit,
  onDelete,
  onMoveToStock,
}: ShoppingListItemRowProps) {
  return (
    <Card variant="listItem">
      <View style={styles.row}>
        <CompletionToggle
          isCompleted={item.isCompleted}
          accessibilityLabel={`Mark ${item.name} ${item.isCompleted ? 'not purchased' : 'purchased'}`}
          disabled={disabled}
          onToggle={onToggle}
        />
        <EditableListText
          value={item.name}
          accessibilityLabel={`Edit shopping item: ${item.name}`}
          onCommit={onEdit}
          disabled={disabled}
          completed={item.isCompleted}
        />
        {item.isCompleted ? (
          <Pressable
            style={[styles.moveButton, disabled && styles.disabled]}
            onPress={onMoveToStock}
            disabled={disabled}
            accessibilityRole="button"
            accessibilityLabel={`Move ${item.name} to stock`}
          >
            <Text size="sm" weight="medium" tone="primary">Move to stock</Text>
          </Pressable>
        ) : null}
        <Pressable
          style={[styles.deleteButton, disabled && styles.disabled]}
          onPress={onDelete}
          disabled={disabled}
          accessibilityRole="button"
          accessibilityLabel={`Delete ${item.name}`}
        >
          <Icon name="trash-outline" size={20} color={colors.danger} />
        </Pressable>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  moveButton: { minHeight: 44, flexShrink: 0, justifyContent: 'center', paddingHorizontal: 12, borderRadius: radius.pill, backgroundColor: colors.primarySoft },
  deleteButton: { width: 44, height: 44, flexShrink: 0, alignItems: 'center', justifyContent: 'center' },
  disabled: { opacity: 0.7 },
});
