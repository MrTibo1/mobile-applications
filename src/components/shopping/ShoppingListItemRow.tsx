import { Pressable, StyleSheet, View } from 'react-native';
import type { ShoppingListItem } from '../../services/shoppingService';
import { Card } from '../primitives/Card';
import { EditableListText } from '../common/EditableListText';
import { Text } from '../primitives/Text';
import { colors } from '../../theme/colors';

interface ShoppingListItemRowProps {
  item: ShoppingListItem;
  disabled?: boolean;
  onToggle: () => void;
  onEdit: (name: string) => Promise<boolean>;
  /** Starts moving a checked item into stock (Story_011). */
  onMoveToStock: () => void;
}

export function ShoppingListItemRow({
  item,
  disabled = false,
  onToggle,
  onEdit,
  onMoveToStock,
}: ShoppingListItemRowProps) {
  return (
    <Card variant="listItem">
      <View style={styles.row}>
        <Pressable
          style={[styles.checkbox, item.isCompleted && styles.checkboxDone, disabled && styles.disabled]}
          onPress={onToggle}
          disabled={disabled}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: item.isCompleted }}
          accessibilityLabel={`Mark ${item.name} ${item.isCompleted ? 'not purchased' : 'purchased'}`}
        >
          {item.isCompleted ? <Text weight="bold" tone="inverse">✓</Text> : null}
        </Pressable>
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
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  checkbox: { width: 26, height: 26, borderRadius: 7, borderWidth: 2, borderColor: colors.controlBorder, alignItems: 'center', justifyContent: 'center' },
  checkboxDone: { backgroundColor: colors.primary, borderColor: colors.primary },
  moveButton: { minHeight: 44, flexShrink: 0, justifyContent: 'center', paddingHorizontal: 12, borderRadius: 9, backgroundColor: colors.neutralFaint },
  disabled: { opacity: 0.7 },
});
