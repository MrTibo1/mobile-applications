import { StyleSheet, View } from 'react-native';
import type { StockItem } from '../../services/stockService';
import { formatQuantity } from '../../utils/quantity';
import { StyledButton } from '../common/StyledButton';
import { Text } from '../primitives/Text';
import { QuantityAdjuster } from './QuantityAdjuster';
import { StockLevelBadge } from './StockLevelBadge';
import { colors } from '../../theme/colors';
import { radius } from '../../theme/shapes';

interface ScannedItemPanelProps {
  item: StockItem;
  disabled?: boolean;
  onAdjust: (change: number) => Promise<boolean>;
  onScanNext: () => void;
}

/** A product found by its barcode: nothing changes until the member adds or uses (BR-STOCK-006). */
export function ScannedItemPanel({ item, disabled = false, onAdjust, onScanNext }: ScannedItemPanelProps) {
  return (
    <View style={styles.panel}>
      <Text size="lg" weight="bold">{item.name}</Text>
      <Text>In stock: {formatQuantity(item.quantity, item.unit)}</Text>
      <StockLevelBadge item={item} />
      <QuantityAdjuster unit={item.unit} disabled={disabled} onAdjust={onAdjust} />
      <StyledButton label="Next product" variant="secondary" disabled={disabled} onPress={onScanNext} />
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { padding: 16, gap: 10, borderRadius: radius.lg, backgroundColor: colors.surface },
});
