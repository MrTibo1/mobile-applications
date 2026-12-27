import { Modal, Pressable, StyleSheet } from 'react-native';
import type { StockItem } from '../../services/stockService';
import { formatQuantity } from '../../utils/quantity';
import { FeedbackMessage } from '../common/FeedbackMessage';
import { StyledButton } from '../common/StyledButton';
import { InputField } from '../primitives/InputField';
import { Text } from '../primitives/Text';

interface MoveToStockDialogProps {
  itemName: string;
  /** The stock item it will be added to, or null when a new one will be created. */
  stockItem: StockItem | null;
  quantity: string;
  error: string;
  isSaving: boolean;
  onQuantityChange: (quantity: string) => void;
  onCancel: () => void;
  onConfirm: () => void;
}

/** Asks how much of a bought item goes into stock, showing the unit of an existing item (Story_011). */
export function MoveToStockDialog({
  itemName,
  stockItem,
  quantity,
  error,
  isSaving,
  onQuantityChange,
  onCancel,
  onConfirm,
}: MoveToStockDialogProps) {
  return (
    <Modal visible transparent animationType="fade" onRequestClose={onCancel}>
      <Pressable style={styles.backdrop} onPress={onCancel}>
        <Pressable style={styles.dialog} onPress={(event) => event.stopPropagation()}>
          <Text size="lg" weight="bold">Move {itemName} to stock</Text>
          <Text color="#52606D">
            {stockItem
              ? `Adds to "${stockItem.name}", now ${formatQuantity(stockItem.quantity, stockItem.unit)}.`
              : 'This will be a new item in your stock.'}
          </Text>
          <InputField
            label={stockItem?.unit ? `Quantity (${stockItem.unit})` : 'Quantity'}
            value={quantity}
            onChangeText={onQuantityChange}
            keyboardType="decimal-pad"
            editable={!isSaving}
            selectTextOnFocus
          />
          <FeedbackMessage message={error} />
          <StyledButton label="Move to stock" isLoading={isSaving} onPress={onConfirm} />
          <StyledButton label="Cancel" variant="secondary" disabled={isSaving} onPress={onCancel} />
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(24, 39, 34, 0.42)', justifyContent: 'center', alignItems: 'center', padding: 16 },
  dialog: { width: '100%', maxWidth: 400, padding: 22, gap: 14, borderRadius: 14, backgroundColor: '#FFFFFF', elevation: 8, shadowColor: '#182722', shadowOpacity: 0.12, shadowRadius: 18, shadowOffset: { width: 0, height: 6 } },
});
