import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { StockItem } from '../../services/stockService';
import { formatQuantity } from '../../utils/quantity';
import { Card } from '../primitives/Card';
import { Text } from '../primitives/Text';
import { QuantityAdjuster } from './QuantityAdjuster';
import { StockLevelBadge } from './StockLevelBadge';
import { colors } from '../../theme/colors';
import { radius } from '../../theme/shapes';

interface StockItemRowProps {
  item: StockItem;
  disabled?: boolean;
  onEdit: () => void;
  onAdjust: (change: number) => Promise<boolean>;
}

/** One stock item. Its name opens the item; its quantity expands the add and use controls. */
export function StockItemRow({ item, disabled = false, onEdit, onAdjust }: StockItemRowProps) {
  const [isAdjusting, setIsAdjusting] = useState(false);

  return (
    <Card variant="listItem">
      <View style={styles.row}>
        <Pressable
          style={styles.details}
          onPress={onEdit}
          accessibilityRole="button"
          accessibilityLabel={`Open ${item.name}`}
        >
          <Text weight="medium">{item.name}</Text>
          <StockLevelBadge item={item} />
        </Pressable>
        <Pressable
          style={[styles.quantity, disabled && styles.disabled]}
          onPress={() => setIsAdjusting((current) => !current)}
          disabled={disabled}
          accessibilityRole="button"
          accessibilityLabel={`Change quantity of ${item.name}, now ${formatQuantity(item.quantity, item.unit)}`}
          accessibilityState={{ expanded: isAdjusting }}
        >
          <Text weight="bold" tone="primary">{formatQuantity(item.quantity, item.unit)}</Text>
          <Ionicons name={isAdjusting ? 'chevron-up' : 'chevron-down'} size={16} color={colors.primary} />
        </Pressable>
      </View>
      {isAdjusting ? <QuantityAdjuster unit={item.unit} disabled={disabled} onAdjust={onAdjust} /> : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  details: { flex: 1, minWidth: 0, minHeight: 44, justifyContent: 'center', gap: 4 },
  quantity: { minHeight: 44, flexShrink: 0, maxWidth: '45%', flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, borderRadius: radius.pill, backgroundColor: colors.primarySoft },
  disabled: { opacity: 0.6 },
});
