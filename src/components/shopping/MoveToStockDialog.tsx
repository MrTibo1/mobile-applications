import type { StockItem } from '../../services/stockService';
import { formatQuantity } from '../../utils/quantity';
import { Dialog } from '../common/Dialog';
import { FeedbackMessage } from '../common/FeedbackMessage';
import { StyledButton } from '../common/StyledButton';
import { InputField } from '../primitives/InputField';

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
    <Dialog
      title={`Move ${itemName} to stock`}
      description={stockItem
        ? `Adds to "${stockItem.name}", now ${formatQuantity(stockItem.quantity, stockItem.unit)}.`
        : 'This will be a new item in your stock.'}
      onClose={onCancel}
    >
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
    </Dialog>
  );
}
